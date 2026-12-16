import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { TopoDoCartao } from "@/componentes/topo-do-cartao";
import { Selo } from "@/ds/dados";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import "@/estilos/telas/configuracao.css";
import { CamposDaTabela } from "@/componentes/campos-da-tabela";
import { Formulario } from "@/componentes/formulario";
import { dia } from "@/formato";
import { hojeNoBrasil } from "@/motor/datas";
import { criarTabela } from "../acoes";

export const metadata = { title: "Tabelas de preços" };
const AQUI = "/configuracao/tabelas";

export default async function Tabelas({ searchParams }: { searchParams: Promise<{ nova?: string }> }) {
  const { nova } = await searchParams;
  const banco = await bancoDoUsuario();
  const [{ data: regionais }, { data: listas }] = await Promise.all([
    banco
      .from("regionais")
      .select("id, nome, tabelas(id, nome, vigente_de, vigente_ate, faixas(count))")
      .order("nome")
      .order("vigente_de", { referencedTable: "tabelas", ascending: false }),
    banco.from("listas_de_veiculos").select("id").order("id"),
  ]);
  const hoje = hojeNoBrasil();
  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Tabelas de preços" }]} />
      <CabecalhoDaPagina
        titulo="Tabelas de preços"
        descricao="Para reajustar, abra a tabela em uso e duplique com a data nova. A atual continua valendo até lá, e as cotações antigas ficam como estão."
        acoes={
          <Link className="botao claro" href={`${AQUI}?nova`}>
            <Icone nome="mais" tamanho={18} />
            Tabela em branco
          </Link>
        }
      />
      {nova !== undefined && (
        <section className="cartao">
          <TopoDoCartao icone="tabela" titulo="Nova tabela em branco" apoio="Sem faixas. Para reajuste, duplique a tabela em uso." />
          <Formulario acao={criarTabela} botao="Criar e preencher as faixas" cancelar={AQUI} classe="no-detalhe">
            <CamposDaTabela regionais={regionais ?? []} listas={(listas ?? []).map((l) => l.id)} />
          </Formulario>
        </section>
      )}
      <div className="grade-de-cartoes">
        {regionais?.map((r) => {
          // R4: entre as vigentes, vale a que começou por último. A lista já vem nessa ordem.
          const emUso = r.tabelas.find((t) => t.vigente_de <= hoje && (!t.vigente_ate || t.vigente_ate >= hoje))?.id;
          return (
            <section className="cartao" key={r.id}>
              <TopoDoCartao
                icone="local"
                titulo={r.nome}
                apoio={`${r.tabelas.length} ${r.tabelas.length === 1 ? "tabela" : "tabelas"}`}
              />
              {!emUso && (
                <p className="recado alerta">Nenhuma tabela vale hoje. Veículos desta regional não têm cotação.</p>
              )}
              <ul className="tabelas-da-regional">
                {r.tabelas.map((t) => (
                  <li key={t.id} className="tabela-da-lista" data-em-uso={t.id === emUso || undefined}>
                    <Icone nome="tabela" tamanho={20} />
                    <span>
                      <Link href={`${AQUI}/${t.id}`}>{t.nome}</Link>
                      <small>
                        Desde {dia(t.vigente_de)}
                        {t.vigente_ate && ` até ${dia(t.vigente_ate)}`}, {t.faixas[0].count} faixas
                      </small>
                    </span>
                    {t.id === emUso ? (
                      <Selo tom="sucesso">
                        <Icone nome="check" tamanho={14} />
                        Em uso
                      </Selo>
                    ) : t.vigente_de > hoje ? (
                      <Selo tom="info">Começa em {dia(t.vigente_de)}</Selo>
                    ) : (
                      <Selo>Anterior</Selo>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
