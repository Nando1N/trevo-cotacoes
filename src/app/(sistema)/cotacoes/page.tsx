import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { planoEscolhido, type Retrato } from "@/cotacao/retrato";
import { situacaoDaProposta } from "@/cotacao/situacao";
import { Selo } from "@/ds/dados";
import { CabecalhoDaPagina } from "@/ds/estrutura";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import { dia, numeroDaCotacao, reais } from "@/formato";
import "@/estilos/telas/cotacoes.css";
import "@/estilos/telas/campos.css";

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

  const de = (pagina - 1) * POR_PAGINA + 1;
  const ate = Math.min(pagina * POR_PAGINA, count ?? 0);

  return (
    <>
      <CabecalhoDaPagina
        titulo="Cotações"
        descricao="Cada cotação guarda os valores do dia em que foi gerada, mesmo que a tabela mude depois."
      />
      <div className="barra-cotacoes">
        <form className="busca-cotacoes" role="search">
          <span className="com-icone">
            <Icone nome="busca" tamanho={18} />
            <input
              name="busca"
              type="search"
              aria-label="Buscar por cliente ou número"
              placeholder="Buscar por cliente ou número da cotação"
              defaultValue={busca}
              // O atalho "/" de outra tela chega aqui com ?foco=busca.
              autoFocus={foco === "busca"}
            />
          </span>
          <button className="botao claro">Buscar</button>
        </form>
        <Link className="botao" href="/negociacoes/nova" aria-keyshortcuts="N">
          <Icone nome="mais" tamanho={18} />
          Nova negociação
        </Link>
      </div>
      <section className="cartao lista-de-cotacoes">
        {data?.length ? (
          <table className="lista">
            <thead>
              <tr>
                <th>Nº da cotação</th>
                <th>Cliente e veículo</th>
                <th>Plano</th>
                <th className="direita">Mensalidade</th>
                <th>Situação</th>
                <th className="direita">Ações</th>
              </tr>
            </thead>
            <tbody>
              {data.map((c) => {
                const r = c.retrato as unknown as Retrato;
                const plano = planoEscolhido(r);
                const s = situacaoDaProposta(c.status, c.valida_ate, c.proposta_situacao);
                const selo = SELOS[s.cor] ?? SELOS[""];
                return (
                  <tr key={c.id}>
                    <td data-rotulo="Nº da cotação" className="numeros">
                      <span>
                        <b>{numeroDaCotacao(c.numero)}</b>
                        <small className="suave">{dia(c.data_da_cotacao)}</small>
                      </span>
                    </td>
                    <td>
                      <div className="cliente-e-veiculo">
                      <span className="icone-do-veiculo">
                        <Icone nome={(r.veiculo.tipo as NomeDoIcone) ?? "carro"} tamanho={20} />
                      </span>
                      <span>
                        <Link href={`/negociacoes/${c.negociacao_id}`}>{r.cliente.nome}</Link>
                        <small>
                          {r.veiculo.marca} {r.veiculo.modelo}
                          {r.veiculo.ano_modelo && ` · ${r.veiculo.ano_modelo}`}
                          {perfil.papel === "administrador" && `, por ${r.vendedor.nome}`}
                        </small>
                      </span>
                      </div>
                    </td>
                    <td data-rotulo="Plano" className="sem-quebra">
                      {plano?.nome ?? (r.resultado.status === "ok" ? "Cliente decide" : "Nenhum")}
                    </td>
                    <td className="direita numeros" data-rotulo="Mensalidade">
                      <b>{plano ? reais(plano.mensalidade_final_centavos) : "–"}</b>
                    </td>
                    <td data-rotulo="Situação">
                      <Selo tom={selo.tom}>
                        <Icone nome={selo.icone} tamanho={14} />
                        {s.nome}
                      </Selo>
                    </td>
                    <td className="direita">
                      <div className="acoes-da-linha">
                        <Link className="texto-botao" href={`/negociacoes/${c.negociacao_id}`}>
                          Ver detalhes
                        </Link>
                        {c.status === "ok" ? (
                          <a className="botao-icone" href={`/p/${c.token}`} target="_blank" aria-label={`Ver proposta ${numeroDaCotacao(c.numero)}`} title="Ver proposta">
                            <Icone nome="documento" tamanho={18} />
                          </a>
                        ) : (
                          <span className="botao-icone" aria-hidden="true" />
                        )}
                      </div>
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
      </section>
      {!!count && (
        <div className="rodape-cotacoes">
          <p className="suave" role="status">
            Mostrando {de}–{ate} de {count} {count === 1 ? "cotação" : "cotações"}
          </p>
          {paginas > 1 && (
            <nav className="paginas" aria-label="Páginas">
              {pagina > 1 ? (
                <Link href={ir(pagina - 1)} aria-label="Página anterior">
                  <Icone nome="seta-direita" tamanho={18} className="virar" />
                </Link>
              ) : (
                <span aria-hidden="true" className="desligada">
                  <Icone nome="seta-direita" tamanho={18} className="virar" />
                </span>
              )}
              {numerosDasPaginas(pagina, paginas).map((n, i) =>
                n === null ? (
                  <span key={`r${i}`} className="reticencias" aria-hidden="true">
                    …
                  </span>
                ) : n === pagina ? (
                  <span key={n} aria-current="page" className="atual">
                    <span className="so-leitor">Página </span>
                    {n}
                  </span>
                ) : (
                  <Link key={n} href={ir(n)} aria-label={`Página ${n}`}>
                    {n}
                  </Link>
                ),
              )}
              {pagina < paginas ? (
                <Link href={ir(pagina + 1)} aria-label="Próxima página">
                  <Icone nome="seta-direita" tamanho={18} />
                </Link>
              ) : (
                <span aria-hidden="true" className="desligada">
                  <Icone nome="seta-direita" tamanho={18} />
                </span>
              )}
            </nav>
          )}
        </div>
      )}
    </>
  );
}

/** A situação da proposta com a cor e o ícone do selo. A palavra é a mesma do resto do sistema. */
const SELOS: Record<string, { tom: "neutro" | "info" | "sucesso" | "atencao" | "perigo"; icone: NomeDoIcone }> = {
  "": { tom: "neutro", icone: "documento" },
  clara: { tom: "info", icone: "seta" },
  verde: { tom: "sucesso", icone: "check" },
  alerta: { tom: "atencao", icone: "alerta" },
  vermelha: { tom: "perigo", icone: "relogio" },
};

/** 1 … 4 5 6 … 21: a primeira, a última e as vizinhas da atual. */
function numerosDasPaginas(atual: number, total: number): (number | null)[] {
  const quero = new Set([1, total, atual - 1, atual, atual + 1].filter((n) => n >= 1 && n <= total));
  const lista = [...quero].sort((a, b) => a - b);
  return lista.flatMap((n, i) => (i > 0 && n - lista[i - 1] > 1 ? [null, n] : [n]));
}
