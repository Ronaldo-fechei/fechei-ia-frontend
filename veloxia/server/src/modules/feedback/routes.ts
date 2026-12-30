/** Feedback de usuários logados: sugestões, reclamações e ideias de melhoria. */
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { db } from "../../db/client";
import { userFeedback } from "../../db/schema";
import { parse } from "../../lib/validation";
import { requireAuth } from "../../plugins/auth";

const feedbackInput = z.object({
  type: z.enum(["suggestion", "complaint", "improvement"]),
  title: z.string().trim().max(120, "O título pode ter no máximo 120 caracteres.").optional().transform((v) => v || undefined),
  message: z
    .string()
    .trim()
    .min(10, "Conte um pouco mais: a mensagem precisa ter pelo menos 10 caracteres.")
    .max(2000, "A mensagem pode ter no máximo 2.000 caracteres."),
});

export async function feedbackRoutes(app: FastifyInstance) {
  app.post("/feedback", { config: { rateLimit: { max: 10, timeWindow: "1 hour" } } }, async (req, reply) => {
    const auth = requireAuth(req);
    const input = parse(feedbackInput, req.body);
    const [row] = await db
      .insert(userFeedback)
      .values({
        workspaceId: auth.workspace.id,
        userId: auth.user.id,
        type: input.type,
        title: input.title ?? null,
        message: input.message,
      })
      .returning({ id: userFeedback.id, createdAt: userFeedback.createdAt });
    return reply.code(201).send({ ok: true, feedback: row });
  });
}
