-- Planos ativos (Grátis e Starter) passam a ser somente Instagram.
-- Grátis: 50 contatos ativos/mês. Pro/Business e assinaturas existentes não são alterados.
UPDATE "plans"
SET
  "limits" = jsonb_set(
    jsonb_set("limits"::jsonb, '{whatsapp_accounts}', '0'::jsonb, true),
    '{active_contacts_per_month}', '50'::jsonb, true
  ),
  "perks" = '["Instagram","2 automações ativas","50 contatos ativos por mês","Construtor básico (até 10 blocos)","Comentário → Direct e Stories"]'::jsonb,
  "updated_at" = now()
WHERE "id" = 'free';
--> statement-breakpoint
UPDATE "plans"
SET
  "description" = 'Para quem vende pelo Instagram.',
  "limits" = jsonb_set("limits"::jsonb, '{whatsapp_accounts}', '0'::jsonb, true),
  "perks" = '["Instagram","Automações ilimitadas","1.000 contatos ativos por mês","Construtor visual completo","Comentário → Direct, Stories e respostas automáticas","Exportação de contatos"]'::jsonb,
  "updated_at" = now()
WHERE "id" = 'starter';
