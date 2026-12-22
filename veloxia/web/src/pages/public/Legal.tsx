import { APP_NAME, COMPANY_CNPJ, COMPANY_LEGAL_NAME } from "@veloxia/shared";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Logo } from "../../components/brand/Logo";
import { useSystemStatus } from "../../hooks/useAuth";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-zinc-900">{title}</h2>
      <div className="mt-2 space-y-3 text-[15px] leading-relaxed text-zinc-700">{children}</div>
    </section>
  );
}

function Privacy({ contact }: { contact: ReactNode }) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Política de Privacidade</h1>
      <p className="mt-2 text-sm text-zinc-500">Em conformidade com a Lei Geral de Proteção de Dados (Lei 13.709/2018 — LGPD).</p>
      <Section title="1. Quem somos">
        <p>
          O {APP_NAME} é uma plataforma que permite a empresas e criadores automatizar respostas no Instagram e no WhatsApp por meio das APIs oficiais
          da Meta. O serviço é operado por {COMPANY_LEGAL_NAME}, inscrita no CNPJ sob o nº {COMPANY_CNPJ}, controladora dos dados da sua conta. Para
          dúvidas sobre privacidade, fale com {contact}.
        </p>
      </Section>
      <Section title="2. Dados que tratamos">
        <p>
          <strong>Dados da sua conta:</strong> nome, e-mail, senha (armazenada apenas como hash criptográfico), registros de acesso e configurações.
        </p>
        <p>
          <strong>Dados do Instagram conectado:</strong> com a sua autorização via login oficial do Instagram, recebemos o identificador, nome de
          usuário, nome, foto e tipo da conta profissional, além de um token de acesso que guardamos criptografado. Nunca pedimos nem armazenamos sua
          senha do Instagram.
        </p>
        <p>
          <strong>Dados do WhatsApp conectado:</strong> com a sua autorização pelo cadastro oficial da Meta, recebemos os identificadores da conta do
          WhatsApp Business e do número, o nome verificado e um token de acesso que guardamos criptografado.
        </p>
        <p>
          <strong>Dados das pessoas que interagem com sua conta:</strong> mensagens do Direct e do WhatsApp, comentários e interações com Stories
          enviados à sua conta, identificador com escopo do Instagram, número de telefone do WhatsApp, nome de usuário, nome e foto públicos e
          informações que essas pessoas fornecem nas conversas (como e-mail ou telefone, quando você configura a captura). Esses dados são tratados em
          seu nome, para prestar o serviço: em relação a eles, você é o controlador e o {APP_NAME} atua como operador.
        </p>
        <p>
          <strong>Dados de pagamento:</strong> os pagamentos são processados pelo Mercado Pago. Guardamos apenas o plano, os valores, as datas e os
          identificadores das cobranças; o e-mail do pagador é enviado ao Mercado Pago na contratação, e os dados de cartão são informados
          diretamente ao Mercado Pago, sem passar pelo {APP_NAME}.
        </p>
        <p>
          <strong>Dados técnicos:</strong> registros de execução das automações, cliques em links rastreados (sem armazenar o endereço IP em texto) e
          métricas agregadas.
        </p>
      </Section>
      <Section title="3. Para que usamos">
        <p>
          Para executar as automações que você configurou, exibir conversas e contatos no painel, gerar métricas, garantir segurança, prevenir abusos,
          cumprir obrigações legais e prestar suporte. Não vendemos dados pessoais e não usamos as conversas dos seus contatos para publicidade.
        </p>
      </Section>
      <Section title="4. Compartilhamento">
        <p>
          Compartilhamos dados apenas com: a Meta (para enviar e receber mensagens pelas APIs oficiais), o Mercado Pago (para processar pagamentos),
          provedores de infraestrutura (hospedagem, banco de dados e envio de e-mails) e, somente quando você usa os recursos de IA, o provedor do
          modelo de linguagem, que recebe apenas o texto que você envia para gerar sugestões. Alguns desses provedores ficam fora do Brasil; a
          transferência internacional ocorre para a execução do contrato com você, nos termos do art. 33 da LGPD.
        </p>
      </Section>
      <Section title="5. Segurança e retenção">
        <p>
          Usamos conexões criptografadas (HTTPS), criptografia dos tokens de acesso, sessões com cookies seguros e controle de acesso por conta. Cada
          usuário acessa somente os próprios dados. Mantemos os dados enquanto sua conta estiver ativa; eventos técnicos de webhook são apagados após 30
          dias.
        </p>
      </Section>
      <Section title="6. Seus direitos">
        <p>
          Você pode acessar, corrigir, exportar (CSV de contatos) e excluir seus dados. A exclusão da conta, em Configurações → Conta, apaga
          definitivamente seus dados e os dos seus contatos. Ao remover o app nas configurações do Instagram, a conta é desconectada; solicitações de
          exclusão feitas pela Meta são atendidas automaticamente e podem ser acompanhadas na página de{" "}
          <Link to="/exclusao-de-dados" className="text-brand-700 underline">
            exclusão de dados
          </Link>
          . Você também pode pedir confirmação do tratamento, informações sobre compartilhamento e revisão de decisões automatizadas, e reclamar à
          Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </Section>
      <Section title="7. Encarregado de dados (DPO)">
        <p>
          Para falar com o encarregado pelo tratamento de dados pessoais do {APP_NAME} ({COMPANY_LEGAL_NAME}) ou exercer seus direitos, entre em
          contato com {contact}. Respondemos às solicitações dos titulares em até 15 dias.
        </p>
      </Section>
    </>
  );
}

function Terms({ contact }: { contact: ReactNode }) {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Termos de Uso</h1>
      <Section title="1. O serviço">
        <p>
          O {APP_NAME}, operado por {COMPANY_LEGAL_NAME} (CNPJ {COMPANY_CNPJ}), automatiza respostas no Instagram e no WhatsApp usando exclusivamente
          as APIs oficiais da Meta. O funcionamento depende da sua conta profissional do Instagram ou da sua conta do WhatsApp Business, das
          permissões que você conceder e da disponibilidade das APIs da Meta.
        </p>
      </Section>
      <Section title="2. Suas responsabilidades">
        <p>
          Você é responsável pelo conteúdo das automações, pelos links enviados e pelo cumprimento das Políticas da Plataforma Meta, dos Termos de Uso
          do Instagram e da legislação aplicável (incluindo o Código de Defesa do Consumidor e a LGPD). É proibido usar o serviço para spam, conteúdo
          enganoso, ilegal ou que viole direitos de terceiros.
        </p>
      </Section>
      <Section title="3. Limites da plataforma">
        <p>
          A Meta impõe regras como a janela de 24 horas para mensagens, uma única resposta privada por comentário e limites de envio. O {APP_NAME}{" "}
          respeita essas regras e não oferece métodos para contorná-las. Recursos não disponibilizados oficialmente pela Meta não são oferecidos.
        </p>
      </Section>
      <Section title="4. Planos e limites">
        <p>
          Cada plano possui limites de automações, contatos e mensagens. Ao atingir um limite, as automações afetadas deixam de executar até o próximo
          período ou a mudança de plano.
        </p>
      </Section>
      <Section title="5. Pagamento, renovação e cancelamento">
        <p>
          Os planos pagos são cobrados pelo Mercado Pago. O plano <strong>mensal</strong> é uma assinatura renovada automaticamente a cada mês no
          cartão autorizado; o plano <strong>anual</strong> é pago uma vez, à vista, e vale por 12 meses. Preços promocionais valem pelo período
          informado na contratação e, ao terminar, as cobranças seguintes passam ao preço de tabela vigente.
        </p>
        <p>
          Você pode cancelar a qualquer momento em Configurações → Plano. O cancelamento impede novas cobranças e o plano continua ativo até o fim do
          período já pago, sem reembolso proporcional desse período (ressalvado o direito de arrependimento abaixo). Se uma cobrança falhar, o plano é
          mantido por até 3 dias após o vencimento; sem pagamento, a conta volta ao plano gratuito.
        </p>
        <p>
          <strong>Direito de arrependimento:</strong> na primeira contratação de um plano pago, você pode desistir em até 7 dias corridos, contados do
          pagamento, com devolução integral do valor (art. 49 do Código de Defesa do Consumidor). Para isso, cancele o plano e peça o reembolso entrando
          em contato com {contact}; o estorno é feito pelo Mercado Pago, no mesmo meio de pagamento.
        </p>
        <p>
          As mensagens do WhatsApp são cobradas pela Meta diretamente na sua conta do WhatsApp Business, conforme a tabela da Meta, e não fazem parte
          do preço dos planos do {APP_NAME}.
        </p>
      </Section>
      <Section title="6. Disponibilidade e responsabilidade">
        <p>
          Trabalhamos para manter o serviço disponível, mas ele pode sofrer interrupções, inclusive por mudanças nas APIs da Meta. Não nos
          responsabilizamos por perdas decorrentes de indisponibilidade de terceiros.
        </p>
      </Section>
      <Section title="7. Contato">
        <p>Dúvidas sobre estes termos: {contact}.</p>
      </Section>
    </>
  );
}

export default function Legal({ kind }: { kind: "privacy" | "terms" }) {
  const { data } = useSystemStatus();
  const contact = data?.supportEmail ? <a href={`mailto:${data.supportEmail}`} className="text-brand-700 underline">{data.supportEmail}</a> : "o canal de suporte informado no painel";
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link to="/">
        <Logo />
      </Link>
      <article className="mt-10">{kind === "privacy" ? <Privacy contact={contact} /> : <Terms contact={contact} />}</article>
      <p className="mt-12 text-sm text-zinc-400">
        <Link to="/privacidade" className="hover:underline">
          Privacidade
        </Link>{" "}
        ·{" "}
        <Link to="/termos" className="hover:underline">
          Termos
        </Link>
      </p>
      <p className="mt-2 text-xs text-zinc-400">
        {COMPANY_LEGAL_NAME} · CNPJ {COMPANY_CNPJ}
      </p>
    </div>
  );
}
