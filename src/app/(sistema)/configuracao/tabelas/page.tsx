import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { Cadastro, TopoDaConfiguracao } from "@/componentes/cadastro";
import { CamposDaTabela } from "@/componentes/campos-da-tabela";
import { Formulario } from "@/componentes/formulario";
import { dia } from "@/formato";
import { hojeNoBrasil } from "@/motor/datas";
import { criarTabela } from "../acoes";

export const metadata = { title: "Tabelas de preços" };

export default async function Tabelas() {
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
      <TopoDaConfiguracao titulo="Tabelas de preços">
        Para reajustar, abra a tabela em uso e duplique com a data nova. A atual continua valendo até lá, e as cotações
        antigas ficam como estão.
      </TopoDaConfiguracao>
      {regionais?.map((r) => {
        // R4: entre as vigentes, vale a que começou por último. A lista já vem nessa ordem.
        const emUso = r.tabelas.find((t) => t.vigente_de <= hoje && (!t.vigente_ate || t.vigente_ate >= hoje))?.id;
        return (
          <section className="cartao" key={r.id}>
            <h2>{r.nome}</h2>
            {!emUso && (
              <p className="recado alerta">Nenhuma tabela vale hoje. Veículos desta regional não têm cotação.</p>
            )}
            <ul className="linhas">
              {r.tabelas.map((t) => (
                <li key={t.id}>
                  <span>
                    <Link href={`/configuracao/tabelas/${t.id}`}>
                      <b>{t.nome}</b>
                    </Link>
                    <small className="suave">
                      Desde {dia(t.vigente_de)}
                      {t.vigente_ate && ` até ${dia(t.vigente_ate)}`}, {t.faixas[0].count} faixas
                    </small>
                  </span>
                  {t.id === emUso ? (
                    <span className="etiqueta verde">Em uso</span>
                  ) : t.vigente_de > hoje ? (
                    <span className="etiqueta clara">Começa em {dia(t.vigente_de)}</span>
                  ) : (
                    <span className="etiqueta">Anterior</span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <section className="cartao cadastros">
        <Cadastro novo titulo="Nova tabela em branco" resumo="Sem faixas. Para reajuste, duplique a atual.">
          <Formulario acao={criarTabela} botao="Criar e preencher as faixas">
            <CamposDaTabela regionais={regionais ?? []} listas={(listas ?? []).map((l) => l.id)} />
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
