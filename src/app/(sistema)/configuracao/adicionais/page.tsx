import { bancoDoUsuario } from "@/banco/servidor";
import type { Tables } from "@/banco/tipos";
import { Cadastro, Marcar, TopoDaConfiguracao } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Dinheiro, Formulario } from "@/componentes/formulario";
import { reais } from "@/formato";
import { salvarAdicional } from "../acoes";

export const metadata = { title: "Adicionais" };

const Campos = ({ adicional: a, todos }: { adicional?: Tables<"adicionais">; todos: Tables<"adicionais">[] }) => (
  <>
    <div className="grade-campos">
      <Campo rotulo="Nome" classe="dobro">
        <input name="nome" required defaultValue={a?.nome} />
      </Campo>
      <Campo rotulo="Preço por mês" dica="Ao mudar, os planos que usam o preço atual acompanham.">
        <Dinheiro nome="preco_centavos" required valor={a?.preco_centavos ?? null} />
      </Campo>
    </div>
    <Marcar
      nome="conflita_com"
      rotulo="Não pode ir junto com"
      opcoes={todos.filter((o) => o.id !== a?.id)}
      marcadas={a ? todos.filter((o) => a.conflita_com.includes(o.id) || o.conflita_com.includes(a.id)).map((o) => o.id) : []}
    />
  </>
);

export default async function Adicionais() {
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("adicionais").select("*, plano_adicionais(preco_centavos)").order("nome");
  const todos = data ?? [];
  return (
    <>
      <TopoDaConfiguracao titulo="Adicionais">
        Serviços extras que somam na mensalidade. Um plano pode cobrar um preço próprio, definido em Planos.
      </TopoDaConfiguracao>
      <section className="cartao cadastros">
        {todos.map((a) => {
          const diferentes = a.plano_adicionais.filter((p) => p.preco_centavos !== a.preco_centavos).length;
          return (
            <Cadastro
              key={a.id}
              titulo={a.nome}
              resumo={diferentes ? "Algum plano cobra um preço próprio" : undefined}
              etiqueta={<b className="numeros">{a.preco_centavos ? reais(a.preco_centavos) : "Sem custo"}</b>}
            >
              <Formulario acao={salvarAdicional.bind(null, a.id)}>
                <Campos adicional={a} todos={todos} />
              </Formulario>
              <Excluir tipo="adicionais" id={a.id} nome={a.nome} />
            </Cadastro>
          );
        })}
        <Cadastro key={`novo-${todos.length}`} novo titulo="Novo adicional">
          <Formulario acao={salvarAdicional.bind(null, null)} botao="Criar adicional">
            <Campos todos={todos} />
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
