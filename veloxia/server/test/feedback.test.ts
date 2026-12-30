import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { db } from "../src/db/client";
import { userFeedback, users } from "../src/db/schema";
import { api, getApp, resetDb, signup } from "./helpers";

beforeEach(async () => {
  await resetDb();
});
afterAll(async () => {
  await (await getApp()).close();
});

describe("feedback de usuários", () => {
  it("usuário logado envia, persiste vinculado à conta e admin lê", async () => {
    const s = await signup("feedback@exemplo.com");

    const created = await api(s, "POST", "/api/feedback", {
      type: "improvement",
      title: "Filtro nas conversas",
      message: "Seria ótimo filtrar conversas por etiqueta para achar clientes mais rápido.",
    });
    expect(created.statusCode, created.body).toBe(201);
    expect(created.json().ok).toBe(true);

    const rows = await db.select().from(userFeedback);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      workspaceId: s.workspaceId,
      userId: s.userId,
      type: "improvement",
      title: "Filtro nas conversas",
      status: "new",
    });

    // Histórico do usuário: só os próprios envios, sem identidade de terceiros.
    const mine = await api(s, "GET", "/api/feedback/mine");
    expect(mine.statusCode, mine.body).toBe(200);
    expect(mine.json().feedback).toHaveLength(1);
    expect(mine.json().feedback[0]).not.toHaveProperty("userEmail");
    const other = await signup("outra-pessoa@exemplo.com");
    const otherMine = await api(other, "GET", "/api/feedback/mine");
    expect(otherMine.statusCode, otherMine.body).toBe(200);
    expect(otherMine.json().feedback).toHaveLength(0);

    // Usuário comum não lê a listagem geral nem feedbacks de ninguém.
    expect((await api(s, "GET", "/api/admin/feedback")).statusCode).toBe(403);
    expect((await api(other, "GET", "/api/admin/feedback")).statusCode).toBe(403);
    expect((await api(null, "POST", "/api/feedback", { type: "suggestion", message: "Mensagem válida de teste" })).statusCode).toBe(401);

    await db.update(users).set({ role: "admin" }).where(eq(users.id, s.userId));
    const list = await api(s, "GET", "/api/admin/feedback?status=new");
    expect(list.statusCode, list.body).toBe(200);
    expect(list.json().feedback[0]).toMatchObject({ type: "improvement", userEmail: "feedback@exemplo.com" });

    const read = await api(s, "POST", `/api/admin/feedback/${rows[0].id}/read`);
    expect(read.statusCode, read.body).toBe(200);
    expect((await db.select().from(userFeedback))[0].status).toBe("read");
  });

  it("valida tipo, tamanho mínimo e máximo", async () => {
    const s = await signup("validacao@exemplo.com");
    expect((await api(s, "POST", "/api/feedback", { type: "outro", message: "Mensagem válida de teste" })).statusCode).toBe(400);
    expect((await api(s, "POST", "/api/feedback", { type: "complaint", message: "curta" })).statusCode).toBe(400);
    expect((await api(s, "POST", "/api/feedback", { type: "suggestion", title: "x".repeat(121), message: "Mensagem válida de teste" })).statusCode).toBe(400);
    expect((await api(s, "POST", "/api/feedback", { type: "suggestion", message: "x".repeat(2001) })).statusCode).toBe(400);
    expect(await db.select().from(userFeedback)).toHaveLength(0);
  });
});
