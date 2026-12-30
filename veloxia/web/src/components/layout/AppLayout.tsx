import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  BookOpen,
  ChartColumn,
  ChevronDown,
  Contact,
  KeyRound,
  LayoutDashboard,
  LayoutTemplate,
  LifeBuoy,
  LogOut,
  Mail,
  BookOpenCheck,
  Menu as MenuIcon,
  MessagesSquare,
  MessageSquareText,
  Radio,
  Settings,
  Shield,
  UserRound,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { api } from "../../lib/api";
import { cn } from "../../lib/cn";
import { relativeTime } from "../../lib/format";
import type { NotificationItem } from "../../lib/types";
import { useLiveEvents } from "../../lib/useLiveEvents";
import { useAuth, useMe } from "../../hooks/useAuth";
import { useChannelAccounts } from "../../hooks/useChannels";
import { ChannelGlyph, Logo } from "../brand/Logo";
import { Avatar, Badge, Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "../ui";

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
  children?: { to: string; label: string; end?: boolean }[];
}

const NAV: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: <LayoutDashboard />, end: true },
  {
    to: "/app/automacoes",
    label: "Automações",
    icon: <Zap />,
    children: [
      { to: "/app/automacoes", label: "Minhas automações", end: true },
      { to: "/app/automacoes/basico", label: "Básico sem canvas" },
      { to: "/app/automacoes/respostas", label: "Respostas automáticas" },
      { to: "/app/automacoes/comentarios", label: "Comentários → DM" },
      { to: "/app/automacoes/stories", label: "Stories" },
      { to: "/app/automacoes/logs", label: "Logs" },
    ],
  },
  { to: "/app/palavras-chave", label: "Palavras-chave", icon: <KeyRound /> },
  { to: "/app/conversas", label: "Conversas", icon: <MessagesSquare /> },
  { to: "/app/contatos", label: "Contatos", icon: <Contact /> },
  { to: "/app/canais", label: "Canais", icon: <Radio /> },
  { to: "/app/como-conectar", label: "Como conectar", icon: <BookOpenCheck /> },
  { to: "/app/modelos", label: "Modelos", icon: <LayoutTemplate /> },
  { to: "/app/analytics", label: "Analytics", icon: <ChartColumn /> },
  { to: "/app/configuracoes", label: "Configurações", icon: <Settings /> },
  { to: "/app/feedback", label: "Feedback", icon: <MessageSquareText /> },
  { to: "/app/ajuda", label: "Ajuda", icon: <LifeBuoy /> },
];


function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const me = useMe();
  const items: NavItem[] = me.user.role === "admin" ? [...NAV, { to: "/app/admin", label: "Administração", icon: <Shield /> }] : NAV;
  return (
    <nav className="flex flex-col gap-0.5 px-3" aria-label="Menu principal">
      {items.map((item) => {
        const active = item.end ? pathname === item.to : pathname.startsWith(item.to);
        return (
          <div key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors [&>svg]:size-[18px]",
                active ? "bg-white/10 text-white" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100",
              )}
            >
              {item.icon}
              <span className="flex-1">{item.label}</span>
              {item.children && <ChevronDown className={cn("size-4 transition-transform", !active && "-rotate-90")} />}
            </NavLink>
            {item.children && active && (
              <div className="mt-0.5 mb-1 ml-[22px] flex flex-col border-l border-white/10 pl-3">
                {item.children.map((child) => (
                  <NavLink
                    key={child.to}
                    to={child.to}
                    end={child.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn("rounded-md px-2 py-1.5 text-[13px] transition-colors", isActive ? "font-medium text-white" : "text-zinc-400 hover:text-zinc-100")
                    }
                  >
                    {child.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function PlanBox() {
  const me = useMe();
  const limit = me.plan.limits.active_contacts_per_month;
  const used = me.usage.active_contacts_per_month;
  const freeLimitReached = me.plan.id === "free" && !!limit && used >= limit;
  return (
    <Link to="/app/configuracoes?aba=plano" className="mx-3 block rounded-xl bg-white/5 p-3 text-xs text-zinc-300 hover:bg-white/10">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-white">Plano {me.plan.name}</span>
        <BookOpen className="size-3.5 opacity-60" />
      </div>
      {limit ? (
        <>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-brand-400" style={{ width: `${Math.min(100, (used / limit) * 100)}%` }} />
          </div>
          <p className="mt-1.5">
            {used.toLocaleString("pt-BR")} de {limit.toLocaleString("pt-BR")} contatos ativos no mês
          </p>
          {freeLimitReached && (
            <p className="mt-2 rounded-lg bg-amber-400/15 px-2 py-1.5 font-medium text-amber-200">
              Limite do plano Grátis atingido. Migre para o Starter e tenha 1.000 contatos/mês →
            </p>
          )}
        </>
      ) : (
        <p className="mt-1">Contatos ilimitados</p>
      )}
    </Link>
  );
}

function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const content = (
    <div className="flex h-full flex-col gap-4 py-4">
      <div className="flex items-center justify-between px-5">
        <Link to="/app" onClick={onClose}>
          <Logo dark />
        </Link>
        <button className="rounded-lg p-1 text-zinc-400 hover:text-white lg:hidden" onClick={onClose} aria-label="Fechar menu">
          <X className="size-5" />
        </button>
      </div>
      <div className="scrollbar-thin flex-1 overflow-y-auto">
        <SidebarNav onNavigate={onClose} />
      </div>
      <PlanBox />
    </div>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink-950 lg:block">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={onClose} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-ink-950 animate-fade-in">{content}</aside>
        </div>
      )}
    </>
  );
}

/** Faixa discreta até o e-mail da conta ser confirmado (o link chega no cadastro). */
function EmailVerifyBanner() {
  const { me } = useAuth();
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem("veloxia:hide-verify-banner") === "1";
    } catch {
      return false;
    }
  });
  if (!me || me.user.emailVerified !== false || hidden) return null;
  const resend = async () => {
    setState("sending");
    try {
      await api.post("/auth/resend-verification");
      setState("sent");
    } catch {
      setState("error");
    }
  };
  const hide = () => {
    setHidden(true);
    try {
      sessionStorage.setItem("veloxia:hide-verify-banner", "1");
    } catch {
      /* sem armazenamento: só esconde nesta tela */
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900 sm:px-6">
      <Mail className="size-4 shrink-0" />
      <span className="min-w-0 flex-1">
        Confirme seu e-mail <strong>{me.user.email}</strong> pelo link que enviamos.{" "}
        {state === "sent" ? "Enviamos um novo link — confira também o spam." : state === "error" ? "Não foi possível reenviar agora. Tente em alguns minutos." : null}
      </span>
      {state !== "sent" && (
        <button onClick={resend} disabled={state === "sending"} className="font-medium underline underline-offset-2 hover:text-amber-950 disabled:opacity-60">
          {state === "sending" ? "Enviando…" : "Reenviar e-mail"}
        </button>
      )}
      <button onClick={hide} className="rounded p-1 hover:bg-amber-100" aria-label="Fechar aviso">
        <X className="size-4" />
      </button>
    </div>
  );
}

/** Convite discreto para o Starter, somente no plano Grátis. */
function StarterBanner() {
  const { me } = useAuth();
  const { pathname } = useLocation();
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem("veloxia:hide-starter-banner") === "1";
    } catch {
      return false;
    }
  });
  if (!me || me.plan.id !== "free" || me.user.role === "admin" || hidden || pathname.startsWith("/app/configuracoes")) return null;
  const hide = () => {
    setHidden(true);
    try {
      sessionStorage.setItem("veloxia:hide-starter-banner", "1");
    } catch {
      /* sem armazenamento: só esconde nesta tela */
    }
  };
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-brand-100 bg-brand-50 px-4 py-2 text-sm text-brand-950 sm:px-6">
      <Zap className="size-4 shrink-0 text-brand-700" />
      <span className="min-w-0 flex-1">
        <strong>Starter:</strong> 1.000 contatos/mês e automações ilimitadas no Instagram por R$39,90/mês.
      </span>
      <Link
        to="/app/configuracoes?aba=plano"
        className="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ver preço
      </Link>
      <button onClick={hide} className="rounded p-1 text-brand-800 hover:bg-brand-100" aria-label="Fechar convite do Starter">
        <X className="size-4" />
      </button>
    </div>
  );
}

function ConnectionStatus() {
  const { data, accounts } = useChannelAccounts();
  if (!data) return null;
  if (!accounts.length) {
    return (
      <Link to="/app/canais" className="hidden items-center gap-2 rounded-lg border border-dashed border-zinc-300 px-3 py-1.5 text-sm text-zinc-600 hover:border-brand-300 hover:text-brand-700 md:flex">
        <Radio className="size-4" />
        Conectar um canal
      </Link>
    );
  }
  return (
    <Link to="/app/canais" className="hidden items-center gap-1.5 rounded-lg px-2 py-1 hover:bg-zinc-100 md:flex" title="Canais conectados">
      {accounts.slice(0, 3).map((a) => {
        const ok = a.status === "connected";
        return (
          <span key={a.id} className="flex items-center gap-1.5 rounded-full bg-zinc-100 py-1 pr-2.5 pl-1.5 text-xs font-medium text-zinc-700">
            <span className={cn("flex size-5 items-center justify-center rounded-full text-white", a.channel === "whatsapp" ? "bg-emerald-500" : "bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600")}>
              <ChannelGlyph channel={a.channel} className="size-3" />
            </span>
            <span className="max-w-32 truncate">{a.channel === "whatsapp" ? a.name || a.displayHandle : a.displayHandle}</span>
            <span className={cn("size-1.5 rounded-full", ok ? "bg-emerald-500" : "bg-red-500")} title={ok ? "Conectado" : "Reconectar"} />
          </span>
        );
      })}
    </Link>
  );
}

function NotificationsMenu() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api.get<{ notifications: NotificationItem[]; unread: number }>("/notifications?limit=15"),
    refetchInterval: 120_000,
  });
  const markAll = async () => {
    await api.post("/notifications/read-all");
    qc.invalidateQueries({ queryKey: ["notifications"] });
  };
  const open = async (n: NotificationItem) => {
    if (!n.readAt) await api.post(`/notifications/${n.id}/read`).catch(() => undefined);
    qc.invalidateQueries({ queryKey: ["notifications"] });
    if (n.linkUrl) navigate(n.linkUrl);
  };
  const tone = { info: "bg-sky-500", success: "bg-emerald-500", warning: "bg-amber-500", error: "bg-red-500" };
  return (
    <Menu>
      <MenuTrigger asChild>
        <button className="relative rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900" aria-label="Notificações">
          <Bell className="size-5" />
          {!!data?.unread && (
            <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
              {data.unread > 9 ? "9+" : data.unread}
            </span>
          )}
        </button>
      </MenuTrigger>
      <MenuContent>
        <div className="w-[min(22rem,calc(100vw-2rem))]">
          <div className="flex items-center justify-between px-2.5 py-2">
            <p className="text-sm font-semibold">Notificações</p>
            {!!data?.unread && (
              <button className="text-xs font-medium text-brand-700 hover:underline" onClick={markAll}>
                Marcar todas como lidas
              </button>
            )}
          </div>
          <MenuSeparator />
          <div className="scrollbar-thin max-h-96 overflow-y-auto">
            {!data?.notifications.length && <p className="px-3 py-8 text-center text-sm text-zinc-500">Nenhuma notificação por enquanto.</p>}
            {data?.notifications.map((n) => (
              <MenuItem key={n.id} onSelect={() => open(n)}>
                <div className="flex w-full gap-2.5">
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.readAt ? "bg-zinc-200" : tone[n.severity])} />
                  <div className="min-w-0 flex-1">
                    <p className={cn("text-sm", n.readAt ? "text-zinc-600" : "font-medium text-zinc-900")}>{n.title}</p>
                    {n.body && <p className="line-clamp-2 text-xs text-zinc-500">{n.body}</p>}
                    <p className="mt-0.5 text-[11px] text-zinc-400">{relativeTime(n.createdAt)}</p>
                  </div>
                </div>
              </MenuItem>
            ))}
          </div>
        </div>
      </MenuContent>
    </Menu>
  );
}

function AccountMenu() {
  const me = useMe();
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <Menu>
      <MenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-lg py-1 pr-1 pl-1 hover:bg-zinc-100 sm:pr-2" aria-label="Menu da conta">
          <Avatar name={me.user.name} size={32} />
          <span className="hidden max-w-32 truncate text-sm font-medium text-zinc-800 sm:block">{me.user.name}</span>
          <ChevronDown className="hidden size-4 text-zinc-400 sm:block" />
        </button>
      </MenuTrigger>
      <MenuContent>
        <div className="px-2.5 py-2">
          <p className="text-sm font-medium">{me.user.name}</p>
          <p className="text-xs text-zinc-500">{me.user.email}</p>
          <Badge tone="brand" className="mt-1.5">
            Plano {me.plan.name}
          </Badge>
        </div>
        <MenuSeparator />
        <MenuItem icon={<UserRound />} onSelect={() => navigate("/app/configuracoes")}>
          Minha conta
        </MenuItem>
        <MenuItem icon={<Radio />} onSelect={() => navigate("/app/canais")}>
          Canais
        </MenuItem>
        <MenuItem icon={<LifeBuoy />} onSelect={() => navigate("/app/ajuda")}>
          Ajuda
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          icon={<LogOut />}
          danger
          onSelect={async () => {
            await logout();
            navigate("/login");
          }}
        >
          Sair
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

const MOBILE_TABS = [
  { to: "/app", label: "Início", icon: LayoutDashboard, end: true },
  { to: "/app/automacoes", label: "Automações", icon: Zap },
  { to: "/app/conversas", label: "Conversas", icon: MessagesSquare },
  { to: "/app/contatos", label: "Contatos", icon: Contact },
];

function MobileTabBar({ onMore }: { onMore: () => void }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Navegação">
      {MOBILE_TABS.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => cn("flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium", isActive ? "text-brand-700" : "text-zinc-500")}>
          <Icon className="size-5" />
          {label}
        </NavLink>
      ))}
      <button onClick={onMore} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-zinc-500">
        <MenuIcon className="size-5" />
        Mais
      </button>
    </nav>
  );
}

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const fullBleed = pathname.includes("/fluxo") || pathname.startsWith("/app/conversas");
  useLiveEvents(true);
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200/80 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="-ml-1 rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Abrir menu">
            <MenuIcon className="size-5" />
          </button>
          <Link to="/app" className="lg:hidden">
            <Logo className="[&>span:last-child]:hidden sm:[&>span:last-child]:inline" />
          </Link>
          <div className="flex-1" />
          <ConnectionStatus />
          <NotificationsMenu />
          <AccountMenu />
        </header>
        <EmailVerifyBanner />
        <StarterBanner />
        <main className={cn(fullBleed ? "pb-[4.5rem] lg:pb-0" : "mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:py-8")}>
          <Outlet />
        </main>
      </div>
      <MobileTabBar onMore={() => setMobileOpen(true)} />
    </div>
  );
}
