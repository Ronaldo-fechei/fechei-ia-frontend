import { afterAll, afterEach, beforeEach, describe, expect, it } from "vitest";
import { api, connectTestAccount, dmPayload, drain, getApp, mockGraph, postWebhook, resetDb, signup, type Session } from "./helpers";

let s: Session;
let graph: ReturnType<typeof mockGraph>;

beforeEach(async () => {
  await resetDb();
  s = await signup();
  graph = mockGraph();
});
afterEach(() => graph.restore());
afterAll(async () => {
  await (await getApp()).close();
});

describe("pacote de ativação", () => {
  it("expõe 8 modelos brasileiros somente Instagram", async () => {
    const res = await api(s, "GET", "/api/templates");
    expect(res.statusCode, res.body).toBe(200);
    const templates = res.json().activationTemplates;
    expect(templates).toHaveLength(8);
    expect(templates.map((t: any) => t.id)).toContain("achadinho-comentario-dm");
    expect(templates.every((t: any) => t.channels.length === 1 && t.channels[0] === "instagram")).toBe(true);
  });

  it("checklist deriva conexão, publicação e primeira DM de dados reais", async () => {
    let dashboard = (await api(s, "GET", "/api/dashboard")).json();
    expect(dashboard.onboarding).toMatchObject({ instagramConnected: false, automationActive: false, firstExecution: false, firstAutomatedMessage: false });

    const account = await connectTestAccount(s.workspaceId);
    const created = await api(s, "POST", "/api/automations", {
      name: "Achadinho",
      mode: "quick",
      publish: true,
      quick: {
        triggerEvent: "dm",
        channels: ["instagram"],
        keywords: [{ text: "link" }],
        message: "Aqui está o link",
        linkUrl: "https://loja.exemplo/produto",
        buttonTitle: "Ver produto",
        linkRequired: true,
        tagName: "Interessado",
      },
    });
    expect(created.statusCode, created.body).toBe(201);
    await postWebhook(dmPayload(account.externalId, "A1", "me manda o link"));
    await drain();

    dashboard = (await api(s, "GET", "/api/dashboard")).json();
    expect(dashboard.onboarding).toMatchObject({
      instagramConnected: true,
      automationCreated: true,
      automationActive: true,
      firstExecution: true,
      firstAutomatedMessage: true,
    });
  });

  it("resposta padrão só entra quando nenhuma palavra-chave combina", async () => {
    const account = await connectTestAccount(s.workspaceId);
    const keyword = await api(s, "POST", "/api/automations", {
      name: "Link",
      mode: "quick",
      publish: true,
      cooldownSeconds: 0,
      quick: { triggerEvent: "dm", channels: ["instagram"], keywords: [{ text: "link" }], message: "Link enviado" },
    });
    expect(keyword.statusCode, keyword.body).toBe(201);
    const fallback = await api(s, "POST", "/api/automations", {
      name: "Boas-vindas",
      mode: "quick",
      publish: true,
      cooldownSeconds: 0,
      quick: { triggerEvent: "dm", channels: ["instagram"], keywords: [], catchAll: true, message: "Oi! Como posso ajudar?" },
    });
    expect(fallback.statusCode, fallback.body).toBe(201);

    await postWebhook(dmPayload(account.externalId, "B1", "quero o link"));
    await postWebhook(dmPayload(account.externalId, "B2", "bom dia"));
    await drain();
    expect(graph.sends().map((c) => c.body.message.text)).toEqual(["Link enviado", "Oi! Como posso ajudar?"]);
  });

  it("coleta telefone digitado, marca tag e confirma", async () => {
    const account = await connectTestAccount(s.workspaceId);
    const created = await api(s, "POST", "/api/automations", {
      name: "Catálogo",
      mode: "quick",
      publish: true,
      cooldownSeconds: 0,
      quick: {
        triggerEvent: "dm",
        channels: ["instagram"],
        keywords: [{ text: "catálogo" }],
        message: "Claro! Posso te enviar o catálogo.",
        captureField: "phone",
        captureQuestion: "Qual é o seu telefone com DDD?",
        successMessage: "Obrigado! Salvei seu contato.",
        tagName: "Lead",
      },
    });
    expect(created.statusCode, created.body).toBe(201);

    await postWebhook(dmPayload(account.externalId, "C1", "quero o catálogo"));
    await drain();
    await postWebhook(dmPayload(account.externalId, "C1", "(11) 98888-7777"));
    await drain();

    expect(graph.sends().map((c) => c.body.message.text)).toEqual([
      "Claro! Posso te enviar o catálogo.",
      "Qual é o seu telefone com DDD?",
      "Obrigado! Salvei seu contato.",
    ]);
    const contacts = (await api(s, "GET", "/api/contacts")).json().contacts;
    expect(contacts).toHaveLength(1);
    const detail = (await api(s, "GET", `/api/contacts/${contacts[0].id}`)).json();
    expect(detail.fields).toContainEqual(expect.objectContaining({ key: "telefone", value: "11988887777" }));
    expect(detail.contact.tags.map((t: any) => t.name)).toContain("Lead");
  });

  it("não vaza automações do Básico para outro workspace", async () => {
    const created = await api(s, "POST", "/api/automations", {
      name: "Privada",
      mode: "quick",
      quick: { triggerEvent: "dm", channels: ["instagram"], keywords: [{ text: "oi" }], message: "Olá" },
    });
    expect(created.statusCode, created.body).toBe(201);
    const other = await signup();
    expect((await api(other, "GET", "/api/automations")).json().automations).toEqual([]);
    expect((await api(other, "GET", `/api/automations/${created.json().automation.id}`)).statusCode).toBe(404);
  });
});
