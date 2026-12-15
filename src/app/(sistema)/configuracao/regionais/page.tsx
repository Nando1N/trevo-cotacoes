import { bancoDoUsuario } from "@/banco/servidor";
import { Cadastro, Marcar, TopoDaConfiguracao } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Formulario } from "@/componentes/formulario";
import { ESTADOS } from "@/formato";
import { salvarRegional } from "../acoes";

export const metadata = { title: "Regionais" };

export default async function Regionais() {
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("regionais").select("id, nome, regional_ufs(uf)").order("nome");
  const regionais = data ?? [];
  const dona = new Map(regionais.flatMap((r) => r.regional_ufs.map((u) => [u.uf, r] as const)));
  const semRegional = Object.keys(ESTADOS).filter((uf) => !dona.has(uf));
  const opcoes = (atual?: string) =>
    Object.entries(ESTADOS).map(([id, nome]) => {
      const de = dona.get(id);
      return { id, nome, detalhe: de && de.id !== atual ? `hoje em ${de.nome}` : undefined };
    });
  return (
    <>
      <TopoDaConfiguracao titulo="Regionais">
        O estado onde o veículo circula define a regional, e a regional define a tabela de preços. Cada estado fica em uma
        só: ao marcar, ele sai da outra.
      </TopoDaConfiguracao>
      {semRegional.length > 0 && (
        <p className="recado alerta">
          Sem regional, e por isso sem cotação: {semRegional.map((uf) => ESTADOS[uf]).join(", ")}.
        </p>
      )}
      <section className="cartao cadastros">
        {regionais.map((r) => {
          const ufs = r.regional_ufs.map((u) => u.uf).sort();
          return (
            <Cadastro key={r.id} titulo={r.nome} resumo={ufs.join(", ") || "Nenhum estado"}>
              <Formulario acao={salvarRegional.bind(null, r.id)}>
                <Campo rotulo="Nome">
                  <input name="nome" required defaultValue={r.nome} />
                </Campo>
                <Marcar nome="ufs" rotulo="Estados" opcoes={opcoes(r.id)} marcadas={ufs} />
              </Formulario>
              <Excluir tipo="regionais" id={r.id} nome={r.nome} />
            </Cadastro>
          );
        })}
        <Cadastro key={`nova-${regionais.length}`} novo titulo="Nova regional">
          <Formulario acao={salvarRegional.bind(null, null)} botao="Criar regional">
            <Campo rotulo="Nome">
              <input name="nome" required />
            </Campo>
            <Marcar nome="ufs" rotulo="Estados" opcoes={opcoes()} />
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
