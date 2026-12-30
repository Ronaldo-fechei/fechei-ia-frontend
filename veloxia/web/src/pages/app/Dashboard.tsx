import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Bot,
  Circle,
  CircleCheck,
  Contact,
  Inbox,
  Lightbulb,
  MessageSquare,
  MessagesSquare,
  MousePointerClick,
  PlugZap,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { TRIGGER_EVENT_INFO, type TriggerEvent } from "@veloxia/shared";
import { ExecutionBadge } from "../../components/automation/badges";
import { Sparkline, TrendChart } from "../../components/charts";
import { StatCard } from "../../components/StatCard";
import { Avatar, Badge, ButtonLink, Card, CardTitle, EmptyState, Segmented, Skeleton } from "../../components/ui";
import { useMe } from "../../hooks/useAuth";
import { api } from "../../lib/api";
import { cn } from "../../lib/cn";
import { delta, formatNumber, formatPercent, formatTime, relativeTime, shortStamp } from "../../lib/format";
import { NewAutomationMenu } from "./automations/AutomationsList";

type Range = "7d" | "30d";
type Metric = "automated" | "messagesIn" | "clicks";

interface DashboardData {
  range: { from: string; to: string; days: number };
  generatedAt: string;
  status: {
    instagramConnected: boolean;
    channelConnected: boolean;
    activeAutomations: number;
    unreadConversations: number;
    unreadMessages: number;
  };
  cards: {
    messagesIn: { value: number; previous: number };
    messagesAutomated: { value: number; previous: number };
    activeAutomations: { value: number; total: number };
    contactsCaptured: { value: number; previous: number; total: number };
    linkClicks: { value: number; previous: number };
    responseRate: { value: number | null; previous: number | null };
    conversationsStarted: { value: number; previous: number };
  };
  performance: { day: string; messagesIn: number; automated: number; executions: number; clicks: number; contacts: number; conversations: number }[];
  topAutomations: { id: string; name: string; status: "active" | "paused" | "draft" | "error" | "archived"; triggerEvent: string; executions: number; link_clicks: number }[];
  recentActivity: {
    id: string;
    startedAt: string;
    status: "running" | "waiting" | "completed" | "failed" | "skipped" | "cancelled";
    skipReason: string | null;
    automationName: string;
    matchedKeyword: string | null;
    inboundText: string | null;
    triggerEvent: string;
    contactUsername: string | null;
    contactName: string | null;
  }[];
  latestConversations: {
    id: string;
    lastMessageAt: string;
    lastMessagePreview: string | null;
    lastMessageDirection: string | null;
    unreadCount: number;
    mode: "automation" | "human";
    contactUsername: string | null;
    contactName: string | null;
    contactPic: string | null;
  }[];
  onboarding: {
    channelConnected: boolean;
    instagramConnected: boolean;
    automationCreated: boolean;
    automationActive: boolean;
    firstMessageReceived: boolean;
    firstExecution: boolean;
    firstAutomatedMessage: boolean;
    completed: boolean;
  };
}

const METRICS: Record<Metric, { label: string; color: string; description: string }> = {
  automated: { label: "Automatizadas", color: "#7c4dff", description: "Mensagens enviadas pelas suas automações, por dia." },
  messagesIn: { label: "Recebidas", color: "#0ea5e9", description: "Mensagens e comentários que chegaram, por dia." },
  clicks: { label: "Cliques", color: "#f59e0b", description: "Cliques nos links enviados pelas automações, por dia." },
};

function Checklist({ o }: { o: DashboardData["onboarding"] }) {
  const steps = [
    {
      done: o.instagramConnected,
      label: "Conectar o Instagram",
      hint: "Conta profissional com permissões de mensagens e comentários.",
      to: "/app/canais?canal=instagram",
      cta: "Conectar Instagram",
    },
    {
      done: o.automationActive,
      label: "Publicar a primeira automação",
      hint: o.automationCreated ? "Você já tem um rascunho: revise e publique." : "Use um modelo pronto e ajuste palavra, mensagem e link.",
      to: o.automationCreated ? "/app/automacoes/basico" : "/app/modelos",
      cta: o.automationCreated ? "Publicar automação" : "Comece por aqui",
    },
    {
      done: o.firstExecution,
      label: "Testar no seu próprio post ou Direct",
      hint: "Comente a palavra-chave em um post seu ou envie a palavra no Direct de outra conta.",
      to: "/app/automacoes/comentarios",
      cta: "Ver como testar",
    },
    {
      done: o.firstAutomatedMessage,
      label: "Ver a primeira DM automática",
      hint: "Quando a primeira resposta sair, ela aparece aqui e nos logs.",
      to: "/app/automacoes/logs",
      cta: "Ver resultado",
    },
  ];
  const done = steps.filter((s) => s.done).length;
  if (done === steps.length) return null;
  const next = steps.find((s) => !s.done)!;
  return (
    <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-white">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-brand-800">
            Ativação da Veloxia · {done} de {steps.length}
          </p>
          <p className="mt-0.5 text-sm text-zinc-600">
            Próximo passo: <strong className="text-zinc-800">{next.label}</strong>. {next.hint}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white ring-1 ring-brand-100" aria-label={`${done} de ${steps.length} etapas concluídas`}>
            <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(done / steps.length) * 100}%` }} />
          </div>
        </div>
        <ButtonLink to={next.to} size="sm" className="shrink-0">
          {next.cta}
        </ButtonLink>
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, index) => (
          <li key={s.label}>
            <Link
              to={s.to}
              className={cn(
                "flex h-full items-start gap-2 rounded-lg bg-white px-3 py-2 text-sm ring-1 ring-zinc-200 transition hover:ring-brand-300",
                s.done && "text-zinc-400",
                s === next && "ring-brand-300",
              )}
            >
              {s.done ? <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" /> : <Circle className="mt-0.5 size-4 shrink-0 text-zinc-300" />}
              <span>
                <span className={cn("block font-medium", s.done && "line-through")}>
                  {index + 1}. {s.label}
                </span>
                <span className="mt-0.5 block text-xs text-zinc-500">{s.hint}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Card>
  );
}

/** Uma única recomendação priorizada a partir do estado real da conta. */
function nextAction(data: DashboardData, days: number) {
  const o = data.onboarding;
  const c = data.cards;
  if (!o.instagramConnected)
    return {
      icon: <PlugZap className="size-5" />,
      title: "Conecte seu Instagram",
      reason: "Sem canal conectado, nenhuma automação consegue responder seus seguidores.",
      cta: "Conectar agora",
      to: "/app/canais?canal=instagram",
    };
  if (!o.automationActive)
    return {
      icon: <Sparkles className="size-5" />,
      title: o.automationCreated ? "Publique seu rascunho" : "Publique a primeira automação",
      reason: "Um modelo pronto leva poucos minutos: palavra-chave, mensagem e link. Depois é só divulgar a palavra nos posts.",
      cta: o.automationCreated ? "Revisar e publicar" : "Ver modelos prontos",
      to: o.automationCreated ? "/app/automacoes/basico" : "/app/modelos",
    };
  if (!o.firstExecution)
    return {
      icon: <Send className="size-5" />,
      title: "Faça o primeiro teste",
      reason: "Sua automação está ativa, mas ainda não disparou. Comente a palavra-chave em um post seu e veja a DM chegar.",
      cta: "Ver como testar",
      to: "/app/automacoes/comentarios",
    };
  if (data.status.unreadConversations > 0)
    return {
      icon: <Inbox className="size-5" />,
      title: `${formatNumber(data.status.unreadConversations)} ${data.status.unreadConversations === 1 ? "conversa aguardando" : "conversas aguardando"} você`,
      reason: "A automação já respondeu o que pôde. Essas conversas têm mensagens não lidas esperando uma pessoa.",
      cta: "Abrir caixa de entrada",
      to: "/app/conversas",
    };
  if (c.messagesAutomated.value > 0 && c.linkClicks.value === 0)
    return {
      icon: <MousePointerClick className="size-5" />,
      title: "Suas DMs saem, mas ninguém clica",
      reason: `Nos últimos ${days} dias foram ${formatNumber(c.messagesAutomated.value)} mensagens automatizadas e nenhum clique em link. Revise o texto e a chamada para o link.`,
      cta: "Revisar automações",
      to: "/app/automacoes",
    };
  return {
    icon: <Lightbulb className="size-5" />,
    title: "Responda mais gente com variações",
    reason: "Adicione variações das palavras-chave (“link”, “me passa o link”, “onde compro”) para a automação reconhecer mais comentários.",
    cta: "Ver palavras-chave",
    to: "/app/palavras-chave",
  };
}

function DeltaText({ current, previous, days, dark = false }: { current: number; previous: number; days: number; dark?: boolean }) {
  if (current + previous === 0) return <span className={dark ? "text-zinc-400" : "text-zinc-400"}>sem movimento no período</span>;
  const d = delta(current, previous);
  const diff = current - previous;
  return (
    <span className={cn("inline-flex items-center gap-1 font-medium tabular-nums", d.up ? "text-emerald-500" : "text-red-500")}>
      {d.up ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
      {diff > 0 ? "+" : ""}
      {formatNumber(diff)}
      {d.pct !== null && (
        <span className="font-normal opacity-80">
          ({d.pct > 0 ? "+" : ""}
          {d.pct}%)
        </span>
      )}
      <span className={cn("font-normal", dark ? "text-zinc-400" : "text-zinc-400")}>vs. {days} dias anteriores</span>
    </span>
  );
}

export default function Dashboard() {
  const me = useMe();
  const [range, setRange] = useState<Range>("30d");
  const [metric, setMetric] = useState<Metric>("automated");
  const days = range === "7d" ? 7 : 30;
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["dashboard", range],
    queryFn: () => api.get<DashboardData>(`/dashboard?range=${range}`),
    refetchInterval: 60_000,
    placeholderData: (prev) => prev,
  });
  const c = data?.cards;
  const firstName = me.user.name.split(" ")[0];
  const series = data?.performance ?? [];
  const hasActivity = series.some((d) => d.messagesIn || d.automated || d.clicks);
  const action = data ? nextAction(data, days) : null;
  const maxExecutions = Math.max(...(data?.topAutomations.map((a) => a.executions) ?? [0]), 1);

  return (
    <div className="space-y-6">
      {/* Topo enxuto: saudação, estado vivo e período */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Olá, {firstName}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-500" aria-live="polite">
            {data ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className={cn("size-2 rounded-full", data.status.instagramConnected ? "bg-emerald-500" : "bg-zinc-300")} aria-hidden="true" />
                  {data.status.instagramConnected ? "Instagram conectado" : "Instagram não conectado"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="size-3.5 text-brand-500" aria-hidden="true" />
                  {formatNumber(data.status.activeAutomations)} {data.status.activeAutomations === 1 ? "automação ativa" : "automações ativas"}
                </span>
                {data.status.unreadConversations > 0 && (
                  <Link to="/app/conversas" className="inline-flex items-center gap-1.5 font-medium text-brand-700 hover:text-brand-800">
                    <Inbox className="size-3.5" aria-hidden="true" />
                    {formatNumber(data.status.unreadConversations)} aguardando você
                  </Link>
                )}
                <span className="text-xs text-zinc-400">
                  atualizado às {formatTime(data.generatedAt)}
                  {isFetching ? " · atualizando…" : ""}
                </span>
              </>
            ) : (
              <span>Carregando o estado da sua conta…</span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={range}
            onChange={setRange}
            size="md"
            items={[
              { value: "7d", label: "7 dias" },
              { value: "30d", label: "30 dias" },
            ]}
          />
          <NewAutomationMenu />
        </div>
      </div>

      {data && <Checklist o={data.onboarding} />}

      {/* Resultado principal + próxima melhor ação */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-label="Resultado principal do período"
          className="relative overflow-hidden rounded-2xl bg-ink-950 p-6 text-white shadow-sm lg:col-span-2"
        >
          <div className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-medium text-zinc-300">Mensagens respondidas pela automação · últimos {days} dias</p>
              {isLoading && !data ? (
                <Skeleton className="mt-3 h-12 w-32 bg-white/10" />
              ) : (
                <p className="mt-2 text-5xl font-semibold tracking-tight tabular-nums">{formatNumber(c?.messagesAutomated.value)}</p>
              )}
              <p className="mt-2 text-sm">
                {c && <DeltaText current={c.messagesAutomated.value} previous={c.messagesAutomated.previous} days={days} dark />}
              </p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-300">
                {c && c.messagesAutomated.value > 0 ? (
                  <>
                    Sua automação respondeu <strong className="text-white">{formatPercent(c.responseRate.value)}</strong> do que chegou e gerou{" "}
                    <strong className="text-white">{formatNumber(c.linkClicks.value)} cliques</strong> em links no período.
                  </>
                ) : (
                  "Quando a primeira automação responder um seguidor, o resultado aparece aqui em tempo real."
                )}
              </p>
            </div>
            <div className="w-full shrink-0 sm:w-52">
              <Sparkline values={series.map((d) => d.automated)} color="#9a79ff" height={64} label="Mensagens automatizadas por dia no período" />
              <p className="mt-1 text-right text-xs text-zinc-400">por dia, últimos {days} dias</p>
            </div>
          </div>
        </section>

        <Card className="flex flex-col justify-between gap-4 border-brand-100 bg-gradient-to-br from-brand-50/80 to-white">
          {action ? (
            <>
              <div>
                <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-brand-700 uppercase">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-brand-600 text-white">{action.icon}</span>
                  Próxima melhor ação
                </p>
                <h2 className="mt-3 text-lg font-semibold tracking-tight text-zinc-900">{action.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">{action.reason}</p>
              </div>
              <ButtonLink to={action.to} className="self-start">
                {action.cta} <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            </>
          ) : (
            <Skeleton className="h-40" />
          )}
        </Card>
      </div>

      {/* KPIs do negócio */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard
          label="Mensagens recebidas"
          value={formatNumber(c?.messagesIn.value)}
          current={c?.messagesIn.value}
          previous={c?.messagesIn.previous}
          icon={<MessageSquare />}
          loading={isLoading && !data}
          spark={series.map((d) => d.messagesIn)}
          sparkColor="#0ea5e9"
          periodLabel={`vs. ${days} dias anteriores`}
          info="Mensagens e comentários que chegaram nos canais conectados no período."
        />
        <StatCard
          label="Cliques em links"
          value={formatNumber(c?.linkClicks.value)}
          current={c?.linkClicks.value}
          previous={c?.linkClicks.previous}
          icon={<MousePointerClick />}
          loading={isLoading && !data}
          spark={series.map((d) => d.clicks)}
          sparkColor="#f59e0b"
          periodLabel={`vs. ${days} dias anteriores`}
          info="Cliques nos links enviados pelas suas automações. É o sinal mais perto da venda."
        />
        <StatCard
          label="Contatos capturados"
          value={formatNumber(c?.contactsCaptured.value)}
          current={c?.contactsCaptured.value}
          previous={c?.contactsCaptured.previous}
          icon={<Contact />}
          loading={isLoading && !data}
          spark={series.map((d) => d.contacts)}
          sparkColor="#10b981"
          hint={c ? `${formatNumber(c.contactsCaptured.total)} no total` : undefined}
          info="Pessoas novas que entraram na sua audiência pelo Instagram no período."
        />
        <StatCard
          label="Conversas iniciadas"
          value={formatNumber(c?.conversationsStarted.value)}
          current={c?.conversationsStarted.value}
          previous={c?.conversationsStarted.previous}
          icon={<MessagesSquare />}
          loading={isLoading && !data}
          spark={series.map((d) => d.conversations)}
          sparkColor="#7c4dff"
          periodLabel={`vs. ${days} dias anteriores`}
          info="Conversas novas abertas no Direct no período, incluindo as iniciadas pela automação."
        />
      </div>

      {/* Gráfico principal + automações campeãs */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle
            title="Desempenho no período"
            description={METRICS[metric].description}
            action={
              <Segmented
                value={metric}
                onChange={setMetric}
                items={[
                  { value: "automated", label: "Automatizadas" },
                  { value: "messagesIn", label: "Recebidas" },
                  { value: "clicks", label: "Cliques" },
                ]}
              />
            }
          />
          {isLoading && !data ? (
            <Skeleton className="h-64" />
          ) : hasActivity ? (
            <TrendChart data={series} series={[{ key: metric, label: METRICS[metric].label, color: METRICS[metric].color }]} height={260} />
          ) : (
            <EmptyState
              icon={<Bot className="size-6" />}
              title="Ainda sem movimento por aqui"
              description="O gráfico nasce com a primeira mensagem. Publique uma automação, divulgue a palavra-chave em um post e volte: os números aparecem no mesmo dia."
              action={
                <ButtonLink to="/app/modelos" size="sm">
                  Ver modelos prontos
                </ButtonLink>
              }
            />
          )}
          <p className="mt-3 text-xs text-zinc-400">
            Quer o detalhe completo, com palavras-chave e links mais clicados?{" "}
            <Link to="/app/analytics" className="font-medium text-brand-700 hover:text-brand-800">
              Abrir Analytics
            </Link>
          </p>
        </Card>

        <Card>
          <CardTitle
            title="Automações campeãs"
            description={`Disparos nos últimos ${days} dias`}
            action={
              <ButtonLink to="/app/automacoes" variant="ghost" size="sm">
                Ver todas
              </ButtonLink>
            }
          />
          {isLoading && !data ? (
            <Skeleton className="h-48" />
          ) : data!.topAutomations.length ? (
            <ul className="space-y-4">
              {data!.topAutomations.map((a, i) => (
                <li key={a.id}>
                  <Link to={`/app/automacoes/${a.id}`} className="group block rounded-lg p-1 transition hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="min-w-0 truncate text-sm font-medium text-zinc-900">
                        <span className="mr-1.5 text-zinc-400 tabular-nums">{i + 1}º</span>
                        {a.name}
                      </p>
                      <p className="shrink-0 text-sm font-semibold tabular-nums">
                        {formatNumber(a.executions)} <span className="text-xs font-normal text-zinc-400">disparos</span>
                      </p>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zinc-100" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-600 to-brand-400 transition-all duration-500"
                        style={{ width: `${Math.max(4, (a.executions / maxExecutions) * 100)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">
                      {TRIGGER_EVENT_INFO[a.triggerEvent as TriggerEvent]?.label}
                      {a.link_clicks > 0 && <> · {formatNumber(a.link_clicks)} cliques em links</>}
                      {a.status !== "active" && (
                        <Badge tone="yellow" className="ml-2">
                          {a.status === "paused" ? "pausada" : a.status}
                        </Badge>
                      )}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<Zap className="size-6" />}
              title="Nenhum disparo ainda"
              description={`Nenhuma automação disparou nos últimos ${days} dias. A campeã aparece aqui assim que a primeira palavra-chave for comentada.`}
              action={
                <ButtonLink to="/app/automacoes" size="sm" variant="secondary">
                  Ver minhas automações
                </ButtonLink>
              }
              className="py-8"
            />
          )}
        </Card>
      </div>

      {/* Atividade viva */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card padded={false}>
          <div className="p-5 pb-2">
            <CardTitle
              title="Atividade recente"
              description="Últimos disparos das automações"
              action={
                <ButtonLink to="/app/automacoes/logs" variant="ghost" size="sm">
                  Ver logs
                </ButtonLink>
              }
              className="mb-0"
            />
          </div>
          {isLoading && !data ? (
            <Skeleton className="m-5 h-48" />
          ) : data!.recentActivity.length ? (
            <ul className="divide-y divide-zinc-100">
              {data!.recentActivity.map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="truncate">
                      <span className="font-medium">{e.contactUsername ? `@${e.contactUsername}` : (e.contactName ?? "Contato")}</span>
                      <span className="text-zinc-500">
                        {" "}
                        {e.triggerEvent === "comment" ? "comentou" : "enviou"} “{e.inboundText}”
                      </span>
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {e.matchedKeyword && (
                        <Badge tone="brand" className="mr-1.5">
                          {e.matchedKeyword.toUpperCase()}
                        </Badge>
                      )}
                      {e.automationName} · {relativeTime(e.startedAt)}
                    </p>
                  </div>
                  <ExecutionBadge status={e.status} skipReason={e.skipReason} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 pb-6">
              <EmptyState
                icon={<Bot className="size-6" />}
                title="Nenhum disparo registrado"
                description="Quando um seguidor comentar sua palavra-chave ou chamar no Direct, o disparo aparece aqui na hora, com o resultado."
                className="py-8"
              />
            </div>
          )}
        </Card>

        <Card padded={false}>
          <div className="p-5 pb-2">
            <CardTitle
              title="Últimas conversas"
              description="Quem chamou você por último"
              action={
                <ButtonLink to="/app/conversas" variant="ghost" size="sm">
                  Abrir caixa de entrada
                </ButtonLink>
              }
              className="mb-0"
            />
          </div>
          {isLoading && !data ? (
            <Skeleton className="m-5 h-48" />
          ) : data!.latestConversations.length ? (
            <ul className="divide-y divide-zinc-100">
              {data!.latestConversations.map((cv) => (
                <li key={cv.id}>
                  <Link to={`/app/conversas/${cv.id}`} className="flex items-center gap-3 px-5 py-3 transition hover:bg-zinc-50">
                    <Avatar src={cv.contactPic} name={cv.contactName ?? cv.contactUsername} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-medium">{cv.contactUsername ? `@${cv.contactUsername}` : (cv.contactName ?? "Contato")}</p>
                        {cv.mode === "human" && <Badge tone="violet">humano</Badge>}
                      </div>
                      <p className="truncate text-sm text-zinc-500">
                        {cv.lastMessageDirection === "outbound" && "Você: "}
                        {cv.lastMessagePreview}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-zinc-400">{shortStamp(cv.lastMessageAt)}</span>
                      {cv.unreadCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[11px] font-semibold text-white">{cv.unreadCount}</span>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-5 pb-6">
              <EmptyState
                icon={<Inbox className="size-6" />}
                title="Nenhuma conversa ainda"
                description="As conversas do Direct aparecem aqui assim que chegarem, com as não lidas em destaque para você não perder ninguém."
                className="py-8"
              />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
