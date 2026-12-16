import Link from "next/link";
import { listarNegociacoes } from "@/banco/negociacoes";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { linkDoWhatsapp } from "@/formato";
import { TopoDoCartao } from "@/componentes/topo-do-cartao";
import { CabecalhoDaPagina } from "@/ds/estrutura";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import "@/estilos/telas/inicio.css";
import { hojeNoBrasil } from "@/motor/datas";

const NA_TELA = 12;

export default async function Inicio() {
  const perfil = await exigirPerfil();
  const banco = await bancoDoUsuario();
  const hoje = hojeNoBrasil();
  const inicioDoMes = `${hoje.slice(0, 7)}-01T00:00:00-03:00`;
  const contar = { count: "exact", head: true } as const;
  const [negociacoes, abertas, enviadasHoje, enviadas, vendas] = await Promise.all([
    listarNegociacoes({ abertas: true }),
    banco.from("negociacoes").select("id", contar).not("etapa", "in", "(venda,perdida)"),
    banco.from("proposta_situacao").select("cotacao_id", contar).gte("enviada_em", `${hoje}T00:00:00-03:00`),
    banco.from("proposta_situacao").select("cotacao_id", contar).gte("enviada_em", inicioDoMes),
    banco
      .from("negociacao_historico")
      .select("negociacao_id, negociacoes!inner(etapa)")
      .eq("evento", "etapa:venda")
      .eq("negociacoes.etapa", "venda")
      .gte("em", inicioDoMes),
  ]);
  const vendidas = new Set(vendas.data?.map((v) => v.negociacao_id)).size;
  const fila = negociacoes.filter((n) => n.passo).sort((a, b) => a.passo!.ordem - b.passo!.ordem);
  const daEquipe = perfil.papel === "administrador";

  return (
    <>
      <CabecalhoDaPagina
        titulo={`Olá, ${perfil.nome.split(" ")[0]}`}
        descricao={daEquipe ? "O dia da equipe inteira." : "O seu dia, na ordem de quem está mais perto de fechar."}
        acoes={
          <Link className="botao" href="/negociacoes/nova" aria-keyshortcuts="N">
            <Icone nome="mais" tamanho={18} />
            Nova negociação
          </Link>
        }
      />
      <ul className="numeros-do-inicio">
        <li className="cartao">
          <span className="icone-do-cartao">
            <Icone nome="funil" tamanho={20} />
          </span>
          <p className="rotulo">Negociações abertas</p>
          <p className="valor">{abertas.count ?? 0}</p>
        </li>
        <li className="cartao">
          <span className="icone-do-cartao">
            <Icone nome="seta" tamanho={20} />
          </span>
          <p className="rotulo">Propostas enviadas hoje</p>
          <p className="valor">{enviadasHoje.count ?? 0}</p>
          <p className="detalhe">{enviadas.count ?? 0} neste mês</p>
        </li>
        <li className="cartao">
          <span className="icone-do-cartao">
            <Icone nome="check" tamanho={20} />
          </span>
          <p className="rotulo">Vendas neste mês</p>
          <p className="valor">{vendidas}</p>
        </li>
      </ul>
      <section className="cartao">
        <TopoDoCartao icone="relogio" titulo="Para fazer agora" apoio="Do que está mais perto de fechar para o resto.">
          <Link className="texto-botao" href="/negociacoes">
            Ver o funil
          </Link>
        </TopoDoCartao>
        {fila.length ? (
          <ul className="fila">
            {fila.slice(0, NA_TELA).map((n) => {
              const cotar = n.passo!.acao.startsWith("Cotar");
              return (
                <li key={n.id} data-urgente={n.passo!.ordem === 1 || undefined}>
                  <span className="icone-do-passo">
                    <Icone nome={ICONE_DO_PASSO[n.passo!.ordem] ?? "relogio"} tamanho={20} />
                  </span>
                  <div>
                    <h3>{n.passo!.acao}</h3>
                    <p className="suave">{n.passo!.porque}</p>
                  </div>
                  <div>
                    <Link href={`/negociacoes/${n.id}`}>{n.cliente_nome}</Link>
                    <p className="suave">
                      {n.marca} {n.modelo}
                      {daEquipe && `, com ${n.vendedor}`}
                    </p>
                  </div>
                  <div className="acoes">
                    <Link className="botao claro pequeno" href={`/negociacoes/${n.id}${cotar ? "/cotar" : ""}`}>
                      {cotar ? "Ver os planos" : "Abrir"}
                      <span className="so-leitor"> {n.cliente_nome}</span>
                    </Link>
                    <a
                      className="botao claro pequeno"
                      target="_blank"
                      href={linkDoWhatsapp(n.cliente_celular, `Oi, ${n.cliente_nome.split(" ")[0]}. Aqui é ${perfil.nome}, da Trevo.`)}
                    >
                      <Icone nome="conversa" tamanho={16} />
                      WhatsApp<span className="so-leitor"> {n.cliente_nome}</span>
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="vazio">
            <p>
              {negociacoes.length
                ? "Tudo em dia. As propostas enviadas estão com os clientes."
                : "Comece pela primeira negociação. Você só precisa do cliente e do veículo."}
            </p>
          </div>
        )}
        {fila.length > NA_TELA && (
          <p className="suave">
            E mais {fila.length - NA_TELA} no <Link href="/negociacoes">funil</Link>.
          </p>
        )}
      </section>
    </>
  );
}

/** O ícone de cada próximo passo (a ordem vem de cotacao/proximo-passo.ts). */
const ICONE_DO_PASSO: Record<number, NomeDoIcone> = {
  1: "dinheiro",
  2: "conversa",
  3: "seta",
  4: "alerta",
  5: "relogio",
  6: "documento",
  7: "conversa",
};
