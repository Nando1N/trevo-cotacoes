import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { planoEscolhido, type Retrato } from "@/cotacao/retrato";
import { situacaoDaProposta } from "@/cotacao/situacao";
import { dia, numeroDaCotacao, reais } from "@/formato";

export const metadata = { title: "Cotações" };
const POR_PAGINA = 25;

export default async function Cotacoes({
  searchParams,
}: {
  searchParams: Promise<{ busca?: string; pagina?: string; foco?: string }>;
}) {
  const { busca = "", pagina: p = "1", foco } = await searchParams;
  const perfil = await exigirPerfil();
  const pagina = Math.max(1, Math.trunc(Number(p)) || 1);
  const banco = await bancoDoUsuario();
  let consulta = banco
    .from("cotacoes")
    .select("*, proposta_situacao(*), negociacoes!inner(cliente_nome)", { count: "exact" })
    .order("numero", { ascending: false })
    .range((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA - 1);
  const termo = busca.trim();
  if (/^\d{1,12}$/.test(termo)) consulta = consulta.eq("numero", Number(termo));
  else if (termo) consulta = consulta.ilike("negociacoes.cliente_nome", `%${termo.replace(/[%_\\]/g, "\\$&")}%`);
  const { data, count } = await consulta;
  const paginas = Math.max(1, Math.ceil((count ?? 0) / POR_PAGINA));
  const ir = (n: number) => `/cotacoes?${new URLSearchParams({ ...(termo && { busca: termo }), pagina: String(n) })}`;

  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>Cotações</h1>
          <p>Cada cotação guarda os valores do dia em que foi gerada, mesmo que a tabela mude depois.</p>
        </div>
        <form className="busca-historico" role="search">
          <input
            name="busca"
            type="search"
            aria-label="Buscar por cliente ou número"
            placeholder="Cliente ou número"
            defaultValue={busca}
            // O atalho "/" de outra tela chega aqui com ?foco=busca.
            autoFocus={foco === "busca"}
          />
          <button className="botao claro">Buscar</button>
        </form>
      </div>
      <section className="cartao">
        {data?.length ? (
          <table className="lista">
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente e veículo</th>
                <th>Plano</th>
                <th className="direita">Mensalidade</th>
                <th>Situação</th>
                <th>
                  <span className="so-leitor">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => {
                const r = c.retrato as unknown as Retrato;
                const plano = planoEscolhido(r);
                const s = situacaoDaProposta(c.status, c.valida_ate, c.proposta_situacao);
                return (
                  <tr key={c.id}>
                    <td data-rotulo="Número" className="numeros">
                      <span>
                        <b>{numeroDaCotacao(c.numero)}</b> <small className="suave">{dia(c.data_da_cotacao)}</small>
                      </span>
                    </td>
                    <td>
                      <Link href={`/negociacoes/${c.negociacao_id}`}>{r.cliente.nome}</Link>
                      <small>
                        {r.veiculo.marca} {r.veiculo.modelo}
                        {perfil.papel === "administrador" && `, por ${r.vendedor.nome}`}
                      </small>
                    </td>
                    <td data-rotulo="Plano">
                      {plano?.nome ?? (r.resultado.status === "ok" ? "Cliente decide" : "Nenhum")}
                    </td>
                    <td className="direita numeros" data-rotulo="Mensalidade">
                      {plano ? reais(plano.mensalidade_final_centavos) : "–"}
                    </td>
                    <td data-rotulo="Situação">
                      <span className={`etiqueta ${s.cor}`}>{s.nome}</span>
                    </td>
                    <td className="direita">
                      {c.status === "ok" && (
                        <a href={`/p/${c.token}`} target="_blank">
                          Ver proposta
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="vazio">
            <p>{termo ? `Nada encontrado para “${termo}”.` : "As cotações geradas aparecem aqui."}</p>
            <Link className="botao" href={termo ? "/cotacoes" : "/negociacoes/nova"}>
              {termo ? "Ver todas" : "Nova negociação"}
            </Link>
          </div>
        )}
        {paginas > 1 && (
          <nav className="acoes" aria-label="Páginas">
            {pagina > 1 && <Link href={ir(pagina - 1)}>Mais recentes</Link>}
            <span className="suave">
              Página {pagina} de {paginas}
            </span>
            {pagina < paginas && <Link href={ir(pagina + 1)}>Mais antigas</Link>}
          </nav>
        )}
      </section>
    </>
  );
}
