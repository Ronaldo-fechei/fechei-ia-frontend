import { CircleCheck, Lightbulb, MessageSquareText, Send, TriangleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Callout, Card, Field, Input, PageHeader, Select, Textarea } from "../../components/ui";
import { api, errorMessage } from "../../lib/api";
import { cn } from "../../lib/cn";

type FeedbackType = "suggestion" | "complaint" | "improvement";

const TYPES: { value: FeedbackType; label: string; description: string; icon: typeof Lightbulb }[] = [
  { value: "suggestion", label: "Sugestão", description: "Uma ideia para deixar o Veloxia melhor", icon: Lightbulb },
  { value: "complaint", label: "Reclamação", description: "Algo não funcionou como deveria", icon: TriangleAlert },
  { value: "improvement", label: "Ideia de melhoria", description: "Um ajuste em algo que já existe", icon: MessageSquareText },
];

export default function FeedbackPage() {
  const [type, setType] = useState<FeedbackType>("suggestion");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (message.trim().length < 10) {
      setError("Conte um pouco mais: a mensagem precisa ter pelo menos 10 caracteres.");
      return;
    }
    setSending(true);
    try {
      await api.post("/feedback", { type, title: title.trim() || undefined, message: message.trim() });
      setSent(true);
      toast.success("Feedback enviado. Obrigado!");
    } catch (err) {
      const text = errorMessage(err);
      setError(text);
      toast.error(text);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="mx-auto max-w-2xl">
        <PageHeader title="Feedback" description="Sugestões, reclamações e ideias de melhoria para o Veloxia." />
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CircleCheck className="size-7" />
          </span>
          <div>
            <h2 className="text-xl font-semibold">Feedback enviado!</h2>
            <p className="mt-2 text-sm text-zinc-600">Obrigado por ajudar a melhorar o Veloxia. Sua mensagem ficou registrada para nossa equipe.</p>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setSent(false);
              setTitle("");
              setMessage("");
              setType("suggestion");
            }}
          >
            Enviar outro feedback
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Feedback" description="Conte para a gente o que pode melhorar no Veloxia. Sua mensagem vai direto para nossa equipe." />
      <Card>
        <form onSubmit={submit} className="space-y-5">
          <Field label="Tipo de feedback">
            <div className="grid gap-2 sm:grid-cols-3">
              {TYPES.map(({ value, label, description, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setType(value)}
                  aria-pressed={type === value}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-colors",
                    type === value ? "border-brand-500 bg-brand-50 text-brand-900" : "border-zinc-200 bg-white text-zinc-700 hover:border-brand-300",
                  )}
                >
                  <Icon className="mb-2 size-5" />
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="mt-0.5 block text-xs text-zinc-500">{description}</span>
                </button>
              ))}
            </div>
            <Select value={type} onChange={(e) => setType(e.target.value as FeedbackType)} className="sr-only" aria-label="Tipo de feedback">
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Título" optional hint="Resuma em poucas palavras, se quiser.">
            <Input value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: filtro nas conversas" />
          </Field>

          <Field label="Mensagem" hint={`${message.trim().length}/2.000 caracteres`}>
            <Textarea
              value={message}
              maxLength={2000}
              rows={7}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Descreva sua sugestão, reclamação ou ideia de melhoria. Se for um problema, conte o que você fez e o que aconteceu."
              required
            />
          </Field>

          {error && <Callout tone="error" title="Não foi possível enviar">{error}</Callout>}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-500">Não inclua senhas, tokens ou dados sensíveis na mensagem.</p>
            <Button type="submit" size="lg" loading={sending} disabled={message.trim().length < 10} icon={<Send className="size-4" />}>
              Enviar feedback
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
