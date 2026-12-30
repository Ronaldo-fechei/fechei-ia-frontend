import { describe, expect, it } from "vitest";
import { ACTIVATION_TEMPLATES, getActivationTemplate } from "./activation";
import { catchAllStartNode, parseFlow, validateFlow } from "./flow";
import { quickAutomationSchema, quickToFlow } from "./quick";

describe("modelos de ativação", () => {
  it("tem 8 receitas brasileiras somente Instagram e compiláveis no Básico", () => {
    expect(ACTIVATION_TEMPLATES).toHaveLength(8);
    for (const template of ACTIVATION_TEMPLATES) {
      expect(template.quick.channels, template.id).toEqual(["instagram"]);
      const input = quickAutomationSchema.parse({
        ...template.quick,
        // Modelos que exigem link só publicam depois do preenchimento.
        linkUrl: template.quick.linkRequired ? "https://loja.exemplo/produto" : template.quick.linkUrl,
      });
      const flow = quickToFlow(input);
      expect(validateFlow(parseFlow(flow)).errors, template.id).toEqual([]);
      expect(flow.nodes.length, template.id).toBeLessThanOrEqual(10);
    }
  });

  it("achadinho e Story exigem link antes de publicar", () => {
    for (const id of ["achadinho-comentario-dm", "stories-link"]) {
      const template = getActivationTemplate(id)!;
      expect(quickAutomationSchema.safeParse(template.quick).success).toBe(false);
    }
  });

  it("resposta padrão dispensa palavra-chave e vira catch-all", () => {
    const template = getActivationTemplate("resposta-padrao-boas-vindas")!;
    const flow = quickToFlow(quickAutomationSchema.parse(template.quick));
    expect(flow.nodes.some((n) => n.type === "keyword")).toBe(false);
    expect(catchAllStartNode(flow)).toBe("reply");
  });

  it("coleta e-mail ou telefone nos campos padrão do contato", () => {
    const template = getActivationTemplate("coletar-contato")!;
    const emailFlow = quickToFlow(quickAutomationSchema.parse(template.quick));
    expect(emailFlow.nodes.find((n) => n.type === "capture")?.data).toMatchObject({ fieldKey: "email", validation: "email" });

    const phoneFlow = quickToFlow(
      quickAutomationSchema.parse({ ...template.quick, captureField: "phone", captureQuestion: "Qual é o seu telefone com DDD?" }),
    );
    expect(phoneFlow.nodes.find((n) => n.type === "capture")?.data).toMatchObject({ fieldKey: "telefone", validation: "phone" });
    expect(phoneFlow.nodes.some((n) => n.type === "add_tag")).toBe(true);
  });

  it("não permite captura em comentário nem resposta padrão fora do Direct", () => {
    expect(
      quickAutomationSchema.safeParse({
        name: "x",
        triggerEvent: "comment",
        keywords: [{ text: "link" }],
        message: "oi",
        captureField: "email",
        captureQuestion: "E-mail?",
      }).success,
    ).toBe(false);
    expect(
      quickAutomationSchema.safeParse({
        name: "x",
        triggerEvent: "story_reply",
        keywords: [],
        catchAll: true,
        message: "oi",
      }).success,
    ).toBe(false);
  });
});
