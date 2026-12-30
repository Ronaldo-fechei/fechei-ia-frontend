import { useQuery } from "@tanstack/react-query";
import { CircleCheck, LayoutTemplate, Sparkles } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ACTIVATION_TEMPLATES, CHANNEL_INFO, NODE_INFO, type Channel, type Flow, type NodeType } from "@veloxia/shared";
import { ChannelGlyph } from "../../components/brand/Logo";
import { TriggerBadge } from "../../components/automation/badges";
import { Badge, Button, ButtonLink, Card, EmptyState, PageHeader, Segmented, Skeleton } from "../../components/ui";
import { api, errorMessage } from "../../lib/api";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  triggerEvent: string;
  channels: Channel[];
  highlights: string[];
  preview: Flow;
}

export default function TemplatesPage() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("Todos");
  const [using, setUsing] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["templates"], queryFn: () => api.get<{ templates: Template[] }>("/templates"), staleTime: Infinity });
  const categories = ["Todos", ...new Set((data?.templates ?? []).map((t) => t.category))];
  const list = (data?.templates ?? []).filter((t) => category === "Todos" || t.category === category);

  const use = async (t: Template) => {
    setUsing(t.id);
    try {
      const { automation } = await api.post<{ automation: { id: string } }>("/automations/from-template", { templateId: t.id });
      toast.success("Modelo copiado como rascunho", { description: "Revise os textos, preencha os links e publique." });
      navigate(`/app/automacoes/${automation.id}/fluxo`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUsing(null);
    }
  };

  return (
    <div className="space-y-10">
      <section>
        <PageHeader
          title="Comece por aqui"
          description="Modelos brasileiros por objetivo, só Instagram, que abrem no formulário Básico sem canvas. Ajuste palavra, mensagem e link, depois publique."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {ACTIVATION_TEMPLATES.map((t) => (
            <Card key={t.id} className="flex flex-col gap-3 border-brand-100">
              <div className="flex items-start justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Sparkles className="size-5" />
                </span>
                <Badge tone="brand">{t.objective}</Badge>
              </div>
              <div>
                <h3 className="font-semibold">{t.name}</h3>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <TriggerBadge event={t.quick.triggerEvent ?? "dm"} />
                  <Badge tone="gray">
                    <ChannelGlyph channel="instagram" className="size-3" /> Instagram
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-zinc-600">{t.description}</p>
              <ul className="space-y-1">
                {t.highlights.map((h) => (
                  <li key={h} className="flex gap-1.5 text-sm text-zinc-600">
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                    {h}
                  </li>
                ))}
              </ul>
              <p className="rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600">{t.setupHint}</p>
              <ButtonLink to={`/app/automacoes/nova?modelo=${t.id}`} className="mt-auto">
                Usar modelo
              </ButtonLink>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Modelos avançados</h2>
          <p className="mt-1 text-sm text-zinc-600">Fluxos para o construtor visual. Nada é publicado sem a sua revisão.</p>
        </div>
        <div className="mb-5 overflow-x-auto">
          <Segmented value={category} onChange={setCategory} items={categories.map((c) => ({ value: c, label: c }))} size="md" />
        </div>
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-60" />
            ))}
          </div>
        ) : !list.length ? (
          <EmptyState icon={<LayoutTemplate className="size-6" />} title="Nenhum modelo nesta categoria" />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((t) => {
              const blocks = [...new Set(t.preview.nodes.filter((n) => n.type !== "trigger").map((n) => n.type))];
              const whatsappSoon = t.channels.includes("whatsapp") || blocks.includes("whatsapp_handoff") || blocks.includes("whatsapp_template");
              return (
                <Card key={t.id} className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{t.name}</h3>
                    <Badge tone="brand">{t.category}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <TriggerBadge event={t.triggerEvent} />
                    {t.channels.map((c) => (
                      <Badge key={c} tone={c === "whatsapp" ? "green" : "gray"}>
                        <ChannelGlyph channel={c} className="size-3" /> {CHANNEL_INFO[c].label}
                      </Badge>
                    ))}
                    {whatsappSoon && <Badge tone="yellow">WhatsApp em breve</Badge>}
                  </div>
                  <p className="text-sm text-zinc-600">{t.description}</p>
                  <ul className="space-y-1">
                    {t.highlights.map((h) => (
                      <li key={h} className="flex gap-1.5 text-sm text-zinc-600">
                        <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                        {h}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-zinc-400">Blocos: {blocks.map((b) => NODE_INFO[b as NodeType].label).join(" · ")}</p>
                  <Button className="mt-auto" onClick={() => use(t)} loading={using === t.id} disabled={!!using || whatsappSoon}>
                    {whatsappSoon ? "Em breve" : "Usar no construtor visual"}
                  </Button>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
