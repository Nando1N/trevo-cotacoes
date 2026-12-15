import { bancoDoUsuario } from "@/banco/servidor";
import { Cadastro, Marcar, TopoDaConfiguracao } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Formulario } from "@/componentes/formulario";
import { salvarBase } from "../acoes";

export const metadata = { title: "Bases" };

const Publico = ({ valor = "interno" }: { valor?: string }) => (
  <Campo rotulo="Público">
    <select name="publico" defaultValue={valor}>
      <option value="interno">Interno</option>
      <option value="externo">Externo</option>
    </select>
  </Campo>
);

export default async function Bases() {
  const banco = await bancoDoUsuario();
  const [{ data: bases }, { data: regionais }] = await Promise.all([
    banco.from("bases").select("id, nome, publico, base_regionais(regional_id)").order("nome"),
    banco.from("regionais").select("id, nome").order("nome"),
  ]);
  const nomes = new Map(regionais?.map((r) => [r.id, r.nome]));
  return (
    <>
      <TopoDaConfiguracao titulo="Bases">
        Cada vendedor cota pela base dele. A base só atende as regionais marcadas aqui. Se atende uma só, o estado do
        veículo é opcional na cotação.
      </TopoDaConfiguracao>
      <section className="cartao cadastros">
        {bases?.map((b) => {
          const atende = b.base_regionais.map((r) => r.regional_id);
          return (
            <Cadastro
              key={b.id}
              titulo={b.nome}
              resumo={atende.length === regionais?.length ? "Todas as regionais" : atende.map((r) => nomes.get(r)).join(", ")}
              etiqueta={<span className="etiqueta">{b.publico === "externo" ? "Externo" : "Interno"}</span>}
            >
              <Formulario acao={salvarBase.bind(null, b.id)}>
                <div className="grade-campos">
                  <Campo rotulo="Nome">
                    <input name="nome" required defaultValue={b.nome} />
                  </Campo>
                  <Publico valor={b.publico} />
                </div>
                <Marcar nome="regionais" rotulo="Regionais que atende" opcoes={regionais ?? []} marcadas={atende} />
              </Formulario>
              <Excluir tipo="bases" id={b.id} nome={b.nome} />
            </Cadastro>
          );
        })}
        <Cadastro key={`nova-${bases?.length}`} novo titulo="Nova base">
          <Formulario acao={salvarBase.bind(null, null)} botao="Criar base">
            <div className="grade-campos">
              <Campo rotulo="Nome">
                <input name="nome" required />
              </Campo>
              <Publico />
            </div>
            <Marcar nome="regionais" rotulo="Regionais que atende" opcoes={regionais ?? []} />
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
