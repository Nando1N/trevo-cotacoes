import Link from "next/link";
import type { ReactNode } from "react";
import "@/estilos/telas/negociacao.css";
import { notFound } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import type { Tables } from "@/banco/tipos";
import { EnviarProposta } from "@/componentes/enviar-proposta";
import { MudarEtapa } from "@/componentes/mudar-etapa";
import { Trilha } from "@/ds/estrutura";
import { Icone, type NomeDoIcone } from "@/ds/icone";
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

  const veiculo = [n.marca, n.modelo, n.ano_modelo].filter(Boolean).join(" · ");

  return (
    <>
      <div className="topo-negociacao">
        <div>
          <Trilha passos={[{ rotulo: "Funil", href: "/negociacoes" }, { rotulo: nomeDaEtapa(n.etapa) }]} />
          <h1 className="ds-h1">{n.cliente_nome}</h1>
          <p className="suave">{veiculo}</p>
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
              <TopoDoCartao icone="documento" titulo="Cotações anteriores" />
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
            <TopoDoCartao icone="pessoa" titulo="Cliente e veículo">
              <Link className="texto-botao" href={`/negociacoes/${id}/editar`}>
                <Icone nome="editar" tamanho={16} />
                Editar
              </Link>
            </TopoDoCartao>
            <dl className="dados com-icones">
              <Dado icone="telefone" rotulo="Celular">
                <a href={linkDoWhatsapp(n.cliente_celular, `Oi, ${n.cliente_nome.split(" ")[0]}.`)} target="_blank">
                  {celular(n.cliente_celular)}
                </a>
              </Dado>
              {n.cliente_email && (
                <Dado icone="envelope" rotulo="E-mail">
                  {n.cliente_email}
                </Dado>
              )}
              <Dado icone={n.tipo as NomeDoIcone} rotulo={`Ano do ${TIPOS[n.tipo]?.toLowerCase() ?? "veículo"}`}>
                {n.ano_modelo ?? "Não informado"}
              </Dado>
              {n.placa && (
                <Dado icone="placa" rotulo="Placa">
                  {n.placa}
                </Dado>
              )}
              <Dado icone="dinheiro" rotulo="Valor FIPE">
                {reais(n.valor_fipe_centavos)}
              </Dado>
              {n.uf && (
                <Dado icone="local" rotulo="Circula em">
                  {ESTADOS[n.uf]}
                </Dado>
              )}
              {perfil.papel === "administrador" && (
                <Dado icone="pessoa" rotulo="Vendedor">
                  {n.perfis.nome}, {n.bases.nome}
                </Dado>
              )}
            </dl>
          </section>
          <section className="cartao">
            <TopoDoCartao icone="relogio" titulo="Histórico" />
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

/** Topo de um cartão: ícone num quadrado verde-claro, título e, à direita, uma ação. */
function TopoDoCartao({ icone, titulo, children }: { icone: NomeDoIcone; titulo: string; children?: ReactNode }) {
  return (
    <div className="topo-do-cartao">
      <span className="icone-do-cartao">
        <Icone nome={icone} tamanho={20} />
      </span>
      <h2>{titulo}</h2>
      {children && <div className="acao-do-cartao">{children}</div>}
    </div>
  );
}

function Dado({ icone, rotulo, children }: { icone: NomeDoIcone; rotulo: string; children: ReactNode }) {
  return (
    <div>
      <Icone nome={icone} tamanho={20} />
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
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
    <section className="cartao ultima-cotacao">
      <TopoDoCartao icone="documento" titulo={`Cotação ${numeroDaCotacao(c.numero)}`}>
        <span className={`etiqueta ${situacao.cor}`}>{situacao.nome}</span>
      </TopoDoCartao>
      {r.resultado.status === "ok" ? (
        <>
          <dl className="numeros-da-cotacao destaque">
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
              <dd>
                <Icone nome="calendario" tamanho={20} />
                {dia(r.resultado.valida_ate)}
              </dd>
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
      <p className="gerada-por">
        <Icone nome="pessoa" tamanho={18} />
        Gerada por {r.cotado_por} em {diaEHora(c.criada_em)}, com a {r.resultado.tabela.nome}.
      </p>
      <Link className="nova-cotacao" href={`/negociacoes/${c.negociacao_id}/cotar`}>
        <Icone nome="mais" tamanho={18} />
        Fazer nova cotação
      </Link>
    </section>
  );
}
