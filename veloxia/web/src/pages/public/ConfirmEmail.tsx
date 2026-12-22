import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ButtonLink, Callout } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { api, errorMessage } from "../../lib/api";
import { AuthLayout } from "./AuthLayout";

/** Destino do link do e-mail de confirmação. */
export default function ConfirmEmail() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const { me } = useAuth();
  const qc = useQueryClient();
  const [state, setState] = useState<"loading" | "ok" | "error">(token ? "loading" : "error");
  const [error, setError] = useState<string | null>(token ? null : "Link incompleto. Abra o link do e-mail ou peça um novo no painel.");
  const sent = useRef(false);

  useEffect(() => {
    if (!token || sent.current) return;
    sent.current = true;
    api
      .post("/auth/verify-email", { token })
      .then(() => {
        setState("ok");
        void qc.invalidateQueries();
      })
      .catch((err) => {
        setState("error");
        setError(errorMessage(err));
      });
  }, [token, qc]);

  return (
    <AuthLayout title="Confirmação de e-mail" subtitle={state === "loading" ? "Confirmando…" : undefined}>
      {state === "ok" ? (
        <div className="space-y-4">
          <Callout tone="success" title="E-mail confirmado!">
            Tudo certo com a sua conta.
          </Callout>
          <ButtonLink to={me ? "/app" : "/login"} className="w-full" size="lg">
            {me ? "Ir para o painel" : "Entrar"}
          </ButtonLink>
        </div>
      ) : state === "error" ? (
        <Callout tone="error" title="Não foi possível confirmar">
          {error}{" "}
          {me ? (
            <>
              Volte ao <Link to="/app" className="underline">painel</Link> e clique em “Reenviar e-mail”.
            </>
          ) : (
            <>
              <Link to="/login" className="underline">Entre na sua conta</Link> e peça um novo link.
            </>
          )}
        </Callout>
      ) : null}
    </AuthLayout>
  );
}
