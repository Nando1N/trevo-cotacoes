import Link from "next/link";
import { notFound } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import type { Tables } from "@/banco/tipos";
import { EnviarProposta } from "@/componentes/enviar-proposta";
import { MudarEtapa } from "@/componentes/mudar-etapa";
import { planoEscolhido, type Retrato } from "@/cotacao/retrato";
import { situacaoDaProposta } from "@/cotacao/situacao";
import { celular, dia, diaEHora, ESTADOS, linkDoWhatsapp, nomeDaEtapa, numeroDaCotacao, reais, TIPOS } from "@/formato";

export const metadata = { title: "Negociação" };

type CotacaoComSituacao = Tables<"cotacoes"> & { proposta_situacao: Tables<"proposta_situacao"> | null };

const EVENTOS: Record<string, string> = {
  criada: "Negociação aberta",
  enviada: "Proposta enviada",
  aberta: "Primeiro acesso ao link da proposta",
};

function contar(evento: string, detalhe: string | null) {
  if (evento.startsWith("etapa:")) {
    return `Foi para ${nomeDaEtapa(evento.slice(6))}${detalhe ? `: ${detalhe.toLowerCase()}` : ""}`;
  }
  if (evento === "cotacao") return `Cotação ${detalhe} gerada`;
  return EVENTOS[evento] ?? evento;
}

export default async function Negociacao({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const perfil = await exigirPerfil();
  const banco = await bancoDoUsuario();
  const [{ data: n }, { data: cotacoes }, { data: historico }] = await Promise.all([
    banco
      .from("negociacoes")
      .select("*, perfis!negociacoes_vendedor_id_fkey(nome), bases(nome)")
      .eq("id", id)
      .maybeSingle(),
    banco
      .from("cotacoes")
      .select("*, proposta_situacao(*)")
      .eq("negociacao_id", id)
      .order("numero", { ascending: false }),
    banco
      .from("negociacao_historico")
      .select("id, evento, detalhe, em")
      .eq("negociacao_id", id)
      .order("id", { ascending: false }),
  ]);
  if (!n) notFound();
  const [ultima, ...antigas] = cotacoes ?? [];

  return (
    <>
      <div className="cabecalho">
        <div>
          <Link className="voltar" href="/negociacoes">
            Funil
          </Link>
          <h1>{n.cliente_nome}</h1>
          <p>
            {n.marca} {n.modelo}
          </p>
        </div>
        <div className="cabecalho-etapa">
          <MudarEtapa id={n.id} etapa={n.etapa} nome={n.cliente_nome} />
          {n.motivo_perda && <small className="suave">Motivo: {n.motivo_perda.toLowerCase()}</small>}
        </div>
      </div>

      <div className="duas">
        <div className="pilha">
          {ultima ? (
            <UltimaCotacao cotacao={ultima} cliente={n.cliente_nome} celularDoCliente={n.cliente_celular} />
          ) : (
            <section className="cartao vazio">
              <h2>Nenhuma cotação ainda</h2>
              <p>Compare os planos e gere a primeira.</p>
              <Link className="botao" href={`/negociacoes/${id}/cotar`}>
                Ver os planos
              </Link>
            </section>
          )}
          {antigas.length > 0 && (
            <section className="cartao">
              <h2>Cotações anteriores</h2>
              <ul className="linhas">
                {antigas.map((c) => (
                  <Anterior key={c.id} cotacao={c} />
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="pilha">
          <section className="cartao">
            <div className="titulo-acao">
              <h2>Cliente e veículo</h2>
              <Link href={`/negociacoes/${id}/editar`}>Editar</Link>
            </div>
            <dl className="dados">
              <div>
                <dt>Celular</dt>
                <dd>
                  <a href={linkDoWhatsapp(n.cliente_celular, `Oi, ${n.cliente_nome.split(" ")[0]}.`)} target="_blank">
                    {celular(n.cliente_celular)}
                  </a>
                </dd>
              </div>
              {n.cliente_email && (
                <div>
                  <dt>E-mail</dt>
                  <dd>{n.cliente_email}</dd>
                </div>
              )}
              <div>
                <dt>{TIPOS[n.tipo]}</dt>
                <dd>
                  {n.ano_modelo ?? "Ano não informado"}
                  {n.placa && `, placa ${n.placa}`}
                </dd>
              </div>
              <div>
                <dt>Valor FIPE</dt>
                <dd>{reais(n.valor_fipe_centavos)}</dd>
              </div>
              {n.uf && (
                <div>
                  <dt>Circula em</dt>
                  <dd>{ESTADOS[n.uf]}</dd>
                </div>
              )}
              {perfil.papel === "administrador" && (
                <div>
                  <dt>Vendedor</dt>
                  <dd>
                    {n.perfis.nome}, {n.bases.nome}
                  </dd>
                </div>
              )}
            </dl>
          </section>
          <section className="cartao">
            <h2>Histórico</h2>
            <ol className="historico">
              {historico?.map((h) => (
                <li key={h.id}>
                  {contar(h.evento, h.detalhe)}
                  <small className="suave">{diaEHora(h.em)}</small>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}

function Anterior({ cotacao: c }: { cotacao: CotacaoComSituacao }) {
  const { resultado, ...r } = c.retrato as unknown as Retrato;
  const p = planoEscolhido({ resultado, ...r });
  const resumo = p
    ? `${p.nome}, ${reais(p.mensalidade_final_centavos)} por mês`
    : resultado.status === "ok"
      ? "Sem plano escolhido"
      : resultado.mensagem;
  return (
    <li>
      <span>
        <b>{numeroDaCotacao(c.numero)}</b> de {dia(c.data_da_cotacao)}
        <small className="suave">{resumo}</small>
      </span>
      {c.status === "ok" && (
        <a href={`/p/${c.token}`} target="_blank">
          Ver proposta
        </a>
      )}
    </li>
  );
}

function UltimaCotacao({
  cotacao: c,
  cliente,
  celularDoCliente,
}: {
  cotacao: CotacaoComSituacao;
  cliente: string;
  celularDoCliente: string;
}) {
  const r = c.retrato as unknown as Retrato;
  const p = planoEscolhido(r);
  const situacao = situacaoDaProposta(c.status, c.valida_ate, c.proposta_situacao);
  return (
    <section className="cartao">
      <div className="titulo-acao">
        <h2>Cotação {numeroDaCotacao(c.numero)}</h2>
        <span className={`etiqueta ${situacao.cor}`}>{situacao.nome}</span>
      </div>
      {r.resultado.status === "ok" ? (
        <>
          <dl className="dados destaque">
            <div>
              <dt>{p ? `${p.nome}, por mês` : "Planos na proposta"}</dt>
              <dd>{p ? reais(p.mensalidade_final_centavos) : r.resultado.planos.map((x) => x.nome).join(" e ")}</dd>
            </div>
            <div>
              <dt>Adesão</dt>
              <dd>{reais(r.resultado.adesao_final_centavos)}</dd>
            </div>
            <div>
              <dt>Participação</dt>
              <dd>{reais(r.resultado.participacao.valor_centavos)}</dd>
            </div>
            <div>
              <dt>Válida até</dt>
              <dd>{dia(r.resultado.valida_ate)}</dd>
            </div>
          </dl>
          {situacao.detalhe && <p className="suave">{situacao.detalhe}</p>}
          <EnviarProposta
            cotacao={c.id}
            token={c.token}
            celular={celularDoCliente}
            enviada={!!c.proposta_situacao?.enviada_em}
            mensagem={`Oi, ${cliente.split(" ")[0]}. Aqui é ${r.vendedor.nome}, da Trevo. A proposta do seu ${r.veiculo.modelo} está pronta e vale até ${dia(r.resultado.valida_ate)}:`}
          />
        </>
      ) : (
        <p>{r.resultado.mensagem}</p>
      )}
      <p className="suave">
        <small>
          Gerada por {r.cotado_por} em {diaEHora(c.criada_em)}, com a {r.resultado.tabela.nome}.
        </small>
      </p>
      <Link className="voltar" href={`/negociacoes/${c.negociacao_id}/cotar`}>
        Fazer nova cotação
      </Link>
    </section>
  );
}
