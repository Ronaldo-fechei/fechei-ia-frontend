/** Painel administrativo (apenas usuários com papel "admin"): erros, fila e webhooks. */
import { and, desc, eq, sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../../db/client";
import { channelAccounts, jobs, plans, subscriptions, systemErrors, userFeedback, users, webhookEvents, workspaces } from "../../db/schema";
import { badRequest, notFound, unavailable } from "../../lib/errors";
import { parse, uuidParam } from "../../lib/validation";
import { requireAdmin } from "../../plugins/auth";
import { audit } from "../../services/audit";
import { planAvailableForNewSubscriptions, planUnavailableMessage } from "../billing/service";
import { enqueue } from "../../queue/queue";

export async function adminRoutes(app: FastifyInstance) {
  app.get("/admin/overview", async (req) => {
    requireAdmin(req);
    const count = async (q: ReturnType<typeof sql>) => ((await db.execute(q)).rows[0] as { n: number }).n;
    return {
      users: await count(sql`select count(*)::int as n from users`),
      workspaces: await count(sql`select count(*)::int as n from workspaces`),
      instagramAccounts: await count(sql`select count(*)::int as n from channel_accounts where channel = 'instagram' and disconnected_at is null`),
      whatsappAccounts: await count(sql`select count(*)::int as n from channel_accounts where channel = 'whatsapp' and disconnected_at is null`),
      jobs: (await db.execute(sql`select status, count(*)::int as n from jobs group by status`)).rows,
      webhooks24h: (await db.execute(sql`select status, count(*)::int as n from webhook_events where received_at > now() - interval '24 hours' group by status`)).rows,
      errors24h: await count(sql`select count(*)::int as n from system_errors where created_at > now() - interval '24 hours'`),
      feedbackNew: await count(sql`select count(*)::int as n from user_feedback where status = 'new'`),
    };
  });

  app.get("/admin/errors", async (req) => {
    requireAdmin(req);
    const rows = await db.select().from(systemErrors).orderBy(desc(systemErrors.createdAt)).limit(200);
    return { errors: rows };
  });

  app.get("/admin/jobs", async (req) => {
    requireAdmin(req);
    const { status } = parse(z.object({ status: z.enum(["pending", "running", "done", "failed", "dead"]).default("dead") }), req.query);
    const rows = await db.select().from(jobs).where(eq(jobs.status, status)).orderBy(desc(jobs.updatedAt)).limit(200);
    return { jobs: rows };
  });

  app.post("/admin/jobs/:id/retry", async (req) => {
    const auth = requireAdmin(req);
    const { id } = parse(z.object({ id: z.coerce.number().int() }), req.params);
    const [row] = await db
      .update(jobs)
      .set({ status: "pending", runAt: new Date(), attempts: 0, lockedAt: null, lockedBy: null, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    if (!row) throw notFound("Job não encontrado.");
    await db.execute(sql`select pg_notify('veloxia_jobs', ${row.type})`);
    await audit({ userId: auth.user.id, action: "admin.job_retry", entityType: "job", entityId: String(id) });
    return { ok: true };
  });

  app.get("/admin/webhooks", async (req) => {
    requireAdmin(req);
    const { status } = parse(z.object({ status: z.enum(["pending", "processed", "failed", "ignored"]).optional() }), req.query);
    const rows = await db
      .select()
      .from(webhookEvents)
      .where(status ? eq(webhookEvents.status, status) : sql`true`)
      .orderBy(desc(webhookEvents.receivedAt))
      .limit(100);
    return { events: rows };
  });

  app.post("/admin/webhooks/:id/reprocess", async (req) => {
    const auth = requireAdmin(req);
    const { id } = parse(uuidParam, req.params);
    const [row] = await db.update(webhookEvents).set({ status: "pending", error: null }).where(eq(webhookEvents.id, id)).returning();
    if (!row) throw notFound("Evento não encontrado.");
    await enqueue("webhook.process", { eventId: id }, { dedupeKey: `webhook:${id}:${Date.now()}` });
    await audit({ userId: auth.user.id, action: "admin.webhook_reprocess", entityType: "webhook_event", entityId: id });
    return { ok: true };
  });

  app.get("/admin/workspaces", async (req) => {
    requireAdmin(req);
    const rows = await db
      .select({
        id: workspaces.id,
        name: workspaces.name,
        createdAt: workspaces.createdAt,
        ownerEmail: users.email,
        planId: subscriptions.planId,
        status: subscriptions.status,
        accounts: sql<number>`(select count(*)::int from channel_accounts ca where ca.workspace_id = ${workspaces.id} and ca.channel = 'instagram' and ca.disconnected_at is null)`,
      })
      .from(workspaces)
      .innerJoin(users, eq(users.id, workspaces.ownerId))
      .leftJoin(subscriptions, eq(subscriptions.workspaceId, workspaces.id))
      .orderBy(desc(workspaces.createdAt))
      .limit(500);
    return { workspaces: rows, plans: await db.select({ id: plans.id, name: plans.name }).from(plans) };
  });

  /** Mudança manual de plano (enquanto não há gateway de pagamento). */
  app.post("/admin/workspaces/:id/plan", async (req) => {
    const auth = requireAdmin(req);
    const { id } = parse(uuidParam, req.params);
    const input = parse(z.object({ planId: z.string().max(40), status: z.enum(["active", "trialing", "canceled"]).default("active"), trialDays: z.number().int().min(1).max(90).optional() }), req.body);
    const [plan] = await db.select().from(plans).where(eq(plans.id, input.planId)).limit(1);
    if (!plan) throw badRequest("Plano inexistente.");
    if (!planAvailableForNewSubscriptions(plan.id)) {
      const [current] = await db.select({ planId: subscriptions.planId }).from(subscriptions).where(eq(subscriptions.workspaceId, id)).limit(1);
      if (current?.planId !== plan.id) throw unavailable(planUnavailableMessage(plan.name));
    }
    await db
      .insert(subscriptions)
      .values({ workspaceId: id, planId: plan.id, status: input.status, provider: "manual", trialEndsAt: input.trialDays ? new Date(Date.now() + input.trialDays * 86400_000) : null, currentPeriodStart: new Date() })
      .onConflictDoUpdate({
        target: subscriptions.workspaceId,
        set: { planId: plan.id, status: input.status, provider: "manual", trialEndsAt: input.trialDays ? new Date(Date.now() + input.trialDays * 86400_000) : null, updatedAt: new Date() },
      });
    await audit({ workspaceId: id, userId: auth.user.id, action: "admin.plan_changed", metadata: { planId: plan.id, status: input.status } });
    return { ok: true };
  });

  app.get("/admin/feedback", async (req) => {
    requireAdmin(req);
    const { status, type } = parse(
      z.object({
        status: z.enum(["new", "read"]).optional(),
        type: z.enum(["suggestion", "complaint", "improvement"]).optional(),
      }),
      req.query,
    );
    const rows = await db
      .select({
        id: userFeedback.id,
        type: userFeedback.type,
        title: userFeedback.title,
        message: userFeedback.message,
        status: userFeedback.status,
        readAt: userFeedback.readAt,
        createdAt: userFeedback.createdAt,
        userName: users.name,
        userEmail: users.email,
        workspaceName: workspaces.name,
      })
      .from(userFeedback)
      .leftJoin(users, eq(users.id, userFeedback.userId))
      .innerJoin(workspaces, eq(workspaces.id, userFeedback.workspaceId))
      .where(and(status ? eq(userFeedback.status, status) : sql`true`, type ? eq(userFeedback.type, type) : sql`true`))
      .orderBy(desc(userFeedback.createdAt))
      .limit(200);
    return { feedback: rows };
  });

  app.post("/admin/feedback/:id/read", async (req) => {
    requireAdmin(req);
    const { id } = parse(uuidParam, req.params);
    const [row] = await db
      .update(userFeedback)
      .set({ status: "read", readAt: new Date(), updatedAt: new Date() })
      .where(eq(userFeedback.id, id))
      .returning({ id: userFeedback.id });
    if (!row) throw notFound("Feedback não encontrado.");
    return { ok: true };
  });

  app.get("/admin/channel-accounts", async (req) => {
    requireAdmin(req);
    const rows = await db
      .select({
        id: channelAccounts.id,
        channel: channelAccounts.channel,
        handle: channelAccounts.handle,
        status: channelAccounts.status,
        webhookError: channelAccounts.webhookError,
        lastError: channelAccounts.lastError,
        lastWebhookAt: channelAccounts.lastWebhookAt,
        tokenExpiresAt: channelAccounts.tokenExpiresAt,
        workspaceId: channelAccounts.workspaceId,
        disconnectedAt: channelAccounts.disconnectedAt,
      })
      .from(channelAccounts)
      .orderBy(desc(channelAccounts.updatedAt))
      .limit(500);
    return { accounts: rows };
  });
}
