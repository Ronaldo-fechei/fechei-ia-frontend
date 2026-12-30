/**
 * Modelos de ativação da Veloxia: receitas curtas, em português brasileiro,
 * que abrem no formulário Básico (sem canvas) já preenchidas.
 *
 * São textos e fluxos próprios da Veloxia. Nenhum modelo promete recurso que
 * o motor atual não suporte: todos usam Instagram e os gatilhos existentes.
 */
import type { QuickAutomationInput } from "./quick";

export interface ActivationTemplate {
  id: string;
  name: string;
  objective: string;
  description: string;
  highlights: string[];
  setupHint: string;
  quick: QuickAutomationInput;
}

const kw = (...words: string[]) =>
  words.map((text) => ({ text, matchType: "contains_word" as const, caseSensitive: false, ignoreAccents: true }));

export const ACTIVATION_TEMPLATES: ActivationTemplate[] = [
  {
    id: "achadinho-comentario-dm",
    name: "Achadinho: comentou, recebeu o link",
    objective: "Vender pelo comentário",
    description: "Quem comentar LINK ou QUERO no post/Reel recebe o link do produto no Direct.",
    highlights: ["Comentário → Direct oficial", "Resposta pública opcional", "Clique no link contado"],
    setupHint: "Cole o link do produto e publique. Depois teste comentando LINK em um post seu.",
    quick: {
      name: "Achadinho — link no Direct",
      triggerEvent: "comment",
      channels: ["instagram"],
      keywords: kw("link", "quero", "eu quero"),
      message: "Oi, {{primeiro_nome|tudo bem}}! 😊 Vi seu comentário e separei o link para você conferir 👇",
      linkUrl: "",
      buttonTitle: "Ver produto",
      linkRequired: true,
      publicReplyEnabled: true,
      publicReplies: ["Te enviei no Direct! 📩", "Acabei de mandar no seu Direct 😉"],
      tagName: "Interessado",
    },
  },
  {
    id: "cupom-direct",
    name: "Cupom no Direct",
    objective: "Gerar venda com desconto",
    description: "Quem pedir CUPOM, PROMO ou DESCONTO recebe o código e o link da oferta.",
    highlights: ["Palavras de compra", "Marca como Interessado", "Link opcional com clique contado"],
    setupHint: "Troque [SEU-CUPOM] pelo código real antes de publicar.",
    quick: {
      name: "Cupom de desconto",
      triggerEvent: "dm",
      channels: ["instagram"],
      keywords: kw("cupom", "promo", "promoção", "desconto"),
      message: "🎉 Separei um cupom para você: [SEU-CUPOM]\nUse no carrinho e confira as condições da oferta.",
      linkUrl: "",
      buttonTitle: "Ver oferta",
      tagName: "Interessado",
    },
  },
  {
    id: "sorteio-comentario",
    name: "Sorteio: participação pelo comentário",
    objective: "Confirmar participantes",
    description: "Quem comentar PARTICIPAR recebe a confirmação e as regras no Direct.",
    highlights: ["Confirmação automática", "Tag Participante do sorteio", "Link das regras opcional"],
    setupHint: "Este modelo confirma e organiza participantes; o sorteio do ganhador continua sendo feito por você.",
    quick: {
      name: "Sorteio — confirmação",
      triggerEvent: "comment",
      channels: ["instagram"],
      keywords: kw("participar", "eu quero", "quero participar"),
      message: "🎁 Participação registrada, {{primeiro_nome|tudo bem}}! Boa sorte.\nConfira as regras e a data do resultado na publicação.",
      linkUrl: "",
      buttonTitle: "Ver regras",
      publicReplyEnabled: true,
      publicReplies: ["Participação registrada! Te mandei os detalhes no Direct 🎁"],
      tagName: "Participante do sorteio",
    },
  },
  {
    id: "faq-direct",
    name: "FAQ: entrega, pagamento e prazo",
    objective: "Responder dúvidas comuns",
    description: "Responde de uma vez as dúvidas que mais chegam no Direct da loja.",
    highlights: ["Entrega, Pix, cartão e prazo", "Texto editável em um só lugar", "Link opcional"],
    setupHint: "Ajuste as respostas para a sua loja. Para separar cada pergunta, use Respostas automáticas.",
    quick: {
      name: "FAQ — dúvidas frequentes",
      triggerEvent: "dm",
      channels: ["instagram"],
      keywords: kw("entrega", "frete", "pagamento", "pix", "parcela", "prazo", "quando chega"),
      message:
        "Oi, {{primeiro_nome|tudo bem}}! 😊\n🚚 Entrega e prazo dependem do seu CEP e aparecem antes de finalizar a compra.\n💳 Pagamento: confira Pix e parcelamento no checkout.\nSe quiser, me diga qual produto você procura que eu te ajudo.",
      linkUrl: "",
      buttonTitle: "Ver produtos",
    },
  },
  {
    id: "coletar-contato",
    name: "Coletar e-mail ou telefone",
    objective: "Transformar seguidor em contato",
    description: "Quem pedir CATÁLOGO informa e-mail ou telefone e fica salvo no contato.",
    highlights: ["Você escolhe e-mail ou telefone", "Validação da resposta", "Tag Lead automática"],
    setupHint: "Escolha e-mail ou telefone no formulário. O dado digitado fica salvo no contato da Veloxia.",
    quick: {
      name: "Catálogo — coletar contato",
      triggerEvent: "dm",
      channels: ["instagram"],
      keywords: kw("catálogo", "catalogo", "novidades", "lista"),
      message: "Claro! 📚 Posso te enviar o catálogo e as novidades.",
      captureField: "email",
      captureQuestion: "Qual é o seu melhor e-mail?",
      successMessage: "Obrigado! Salvei seu contato e em breve você recebe as novidades. 💌",
      linkUrl: "",
      buttonTitle: "Abrir catálogo",
      tagName: "Lead",
    },
  },
  {
    id: "stories-link",
    name: "Story: resposta vira link no Direct",
    objective: "Aproveitar respostas aos Stories",
    description: "Quem responder ao Story com QUERO recebe o link mostrado na tela.",
    highlights: ["Gatilho de resposta ao Story", "Link com clique contado", "Tag Interessado"],
    setupHint: "Cole o link da oferta do Story e teste respondendo ao seu próprio Story.",
    quick: {
      name: "Story — link da oferta",
      triggerEvent: "story_reply",
      channels: ["instagram"],
      keywords: kw("quero", "link", "eu quero"),
      message: "Que bom que você curtiu o Story! 💜 Aqui está o link que mostrei 👇",
      linkUrl: "",
      buttonTitle: "Abrir link",
      linkRequired: true,
      tagName: "Interessado",
    },
  },
  {
    id: "palavra-chave-direct",
    name: "Palavra-chave no Direct",
    objective: "Responder preço e interesse",
    description: "Quem mandar PREÇO, VALOR ou QUERO recebe a resposta e o link na hora.",
    highlights: ["Resposta imediata", "Variações de palavra", "Link opcional"],
    setupHint: "Troque as palavras e a resposta para o seu produto principal.",
    quick: {
      name: "Preço no Direct",
      triggerEvent: "dm",
      channels: ["instagram"],
      keywords: kw("preço", "preco", "valor", "quanto custa", "quero"),
      message: "Oi, {{primeiro_nome|tudo bem}}! 😊 Aqui você confere o preço atualizado e todos os detalhes 👇",
      linkUrl: "",
      buttonTitle: "Ver preço",
      tagName: "Interessado",
    },
  },
  {
    id: "resposta-padrao-boas-vindas",
    name: "Boas-vindas e resposta padrão",
    objective: "Nenhuma DM sem resposta",
    description: "Quando nenhuma palavra-chave combinar, envia boas-vindas e orienta o próximo passo.",
    highlights: ["Só entra se outra automação não responder", "Menu em texto simples", "Sem prometer novo seguidor"],
    setupHint: "A API oficial não avisa novo seguidor; este modelo responde a primeira/qualquer DM sem palavra-chave.",
    quick: {
      name: "Boas-vindas — resposta padrão",
      triggerEvent: "dm",
      channels: ["instagram"],
      keywords: [],
      catchAll: true,
      message:
        "Oi, {{primeiro_nome|tudo bem}}! 👋 Obrigado por chamar.\nMe diga o que você procura ou envie uma destas palavras:\n• LINK — ver produtos\n• CUPOM — desconto\n• ENTREGA — prazos e frete",
      linkUrl: "",
      buttonTitle: "Ver produtos",
    },
  },
];

export function getActivationTemplate(id: string): ActivationTemplate | undefined {
  return ACTIVATION_TEMPLATES.find((t) => t.id === id);
}
