import Link from "next/link";
import { listarNegociacoes } from "@/banco/negociacoes";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { linkDoWhatsapp } from "@/formato";
import { Icone } from "@/componentes/icones";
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
      <div className="cabecalho">
        <div>
          <h1>Olá, {perfil.nome.split(" ")[0]}</h1>
          <p>{daEquipe ? "O dia da equipe inteira." : "O seu dia, na ordem de quem está mais perto de fechar."}</p>
        </div>
        <Link className="botao" href="/negociacoes/nova" aria-keyshortcuts="N">
          <Icone nome="mais" />
          Nova negociação
        </Link>
      </div>
      <dl className="cartao numeros-do-dia">
        <div>
          <dt>Negociações abertas</dt>
          <dd>{abertas.count ?? 0}</dd>
        </div>
        <div>
          <dt>Propostas enviadas hoje</dt>
          <dd>{enviadasHoje.count ?? 0}</dd>
          <dd className="detalhe">
            <small>{enviadas.count ?? 0} neste mês</small>
          </dd>
        </div>
        <div>
          <dt>Vendas neste mês</dt>
          <dd>{vendidas}</dd>
        </div>
      </dl>
      <section className="cartao">
        <div className="titulo-acao">
          <h2>Para fazer agora</h2>
          <Link href="/negociacoes">Ver o funil</Link>
        </div>
        {fila.length ? (
          <ul className="fila">
            {fila.slice(0, NA_TELA).map((n) => (
              <li key={n.id}>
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
                  <Link className="botao claro pequeno" href={`/negociacoes/${n.id}${n.passo!.acao.startsWith("Cotar") ? "/cotar" : ""}`}>
                    {n.passo!.acao.startsWith("Cotar") ? "Ver os planos" : "Abrir"}
                  </Link>
                  <a
                    className="botao claro pequeno"
                    target="_blank"
                    href={linkDoWhatsapp(n.cliente_celular, `Oi, ${n.cliente_nome.split(" ")[0]}. Aqui é ${perfil.nome}, da Trevo.`)}
                  >
                    WhatsApp
                  </a>
                </div>
              </li>
            ))}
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
