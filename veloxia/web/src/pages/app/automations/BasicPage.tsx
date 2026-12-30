import { LayoutTemplate, MessageCircle, MessagesSquare, Plus, Radio, Sparkles, Zap } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { ButtonLink, Card, EmptyState, PageHeader, Segmented, Skeleton } from "../../../components/ui";
import { useAutomations } from "../../../hooks/useAutomations";
import { AutomationCard } from "./AutomationsList";

const FILTERS = [
  { value: "all", label: "Todas" },
  { value: "comment", label: "Comentário → DM" },
  { value: "story", label: "Stories" },
  { value: "dm", label: "Palavra-chave" },
  { value: "default", label: "Resposta padrão" },
] as const;

type Filter = (typeof FILTERS)[number]["value"];

const SHORTCUTS = [
  {
    icon: <MessageCircle className="size-5" />,
    title: "Comentário em post ou Reel",
    description: "“Comente LINK” e a pessoa recebe a mensagem no Direct.",
    to: "/app/automacoes/nova?modelo=achadinho-comentario-dm",
  },
  {
    icon: <Sparkles className="size-5" />,
    title: "Resposta ao Story",
    description: "Quem responder ao Story recebe o link da oferta.",
    to: "/app/automacoes/nova?modelo=stories-link",
  },
  {
    icon: <MessagesSquare className="size-5" />,
    title: "Palavra-chave no Direct",
    description: "PREÇO, CUPOM, LINK ou outra palavra ativa a resposta.",
    to: "/app/automacoes/nova?modelo=palavra-chave-direct",
  },
  {
    icon: <Radio className="size-5" />,
    title: "Boas-vindas / resposta padrão",
    description: "Responde quando nenhuma palavra-chave combinar.",
    to: "/app/automacoes/nova?modelo=resposta-padrao-boas-vindas",
  },
];

export default function BasicPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const { data, isLoading } = useAutomations({ kind: "standard" });
  const basic = (data?.automations ?? []).filter((a) => a.mode === "quick");
  const list = basic.filter((a) => {
    const quick = (a.quickConfig ?? {}) as { catchAll?: boolean };
    if (filter === "all") return true;
    if (filter === "story") return a.triggerEvent === "story_reply" || a.triggerEvent === "story_mention";
    if (filter === "default") return !!quick.catchAll;
    if (filter === "dm") return a.triggerEvent === "dm" && !quick.catchAll;
    return a.triggerEvent === filter;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Básico sem canvas"
        description="Automações simples do Instagram em formulário: escolha o gatilho, a palavra e a resposta. O construtor visual continua disponível para fluxos avançados."
        actions={
          <>
            <ButtonLink to="/app/modelos" variant="secondary" icon={<LayoutTemplate className="size-4" />}>
              Comece por aqui
            </ButtonLink>
            <ButtonLink to="/app/automacoes/nova" icon={<Plus className="size-4" />}>
              Nova automação básica
            </ButtonLink>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {SHORTCUTS.map((s) => (
          <Link key={s.title} to={s.to} className="rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-pop">
            <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">{s.icon}</span>
            <p className="mt-3 font-semibold">{s.title}</p>
            <p className="mt-1 text-sm text-zinc-600">{s.description}</p>
            <p className="mt-3 text-sm font-medium text-brand-700">Criar com modelo →</p>
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto">
        <Segmented value={filter} onChange={setFilter} items={FILTERS.map((f) => ({ value: f.value, label: f.label }))} size="md" />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-64 rounded-xl" />
          ))}
        </div>
      ) : !list.length ? (
        <Card>
          <EmptyState
            icon={<Zap className="size-6" />}
            title={basic.length ? "Nenhuma automação neste filtro" : "Crie sua primeira automação básica"}
            description={
              basic.length
                ? "Troque o filtro ou crie uma nova a partir de um modelo."
                : "Comece pelo achadinho comentário → DM: ajuste a palavra, cole o link e publique."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <ButtonLink to="/app/modelos" icon={<LayoutTemplate className="size-4" />}>
                  Ver modelos
                </ButtonLink>
                <ButtonLink to="/app/automacoes/nova" variant="secondary" icon={<Plus className="size-4" />}>
                  Criar do zero
                </ButtonLink>
              </div>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((a) => (
            <AutomationCard key={a.id} a={a} />
          ))}
        </div>
      )}
    </div>
  );
}
