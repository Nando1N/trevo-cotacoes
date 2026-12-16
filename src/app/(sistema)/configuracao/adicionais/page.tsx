import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import type { Tables } from "@/banco/tipos";
import { Marcar } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Dinheiro, Formulario } from "@/componentes/formulario";
import { Explicacao, ItemDaLista, ListaEDetalhe, TopoDoDetalhe } from "@/componentes/lista-e-detalhe";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import { reais } from "@/formato";
import { salvarAdicional } from "../acoes";

export const metadata = { title: "Adicionais" };
const AQUI = "/configuracao/adicionais";

const Campos = ({ adicional: a, todos }: { adicional?: Tables<"adicionais">; todos: Tables<"adicionais">[] }) => (
  <>
    <div className="grade-campos">
      <Campo rotulo="Nome" obrigatorio>
        <input name="nome" required defaultValue={a?.nome} />
      </Campo>
      <Campo rotulo="Preço por mês" obrigatorio dica="Ao mudar, os planos que usam o preço atual acompanham.">
        <Dinheiro nome="preco_centavos" required valor={a?.preco_centavos ?? null} placeholder="0,00" />
      </Campo>
    </div>
    <Marcar
      nome="conflita_com"
      rotulo="Não pode ir junto com"
      descricao="O vendedor não consegue marcar os dois na mesma cotação."
      opcoes={todos.filter((o) => o.id !== a?.id)}
      marcadas={a ? todos.filter((o) => a.conflita_com.includes(o.id) || o.conflita_com.includes(a.id)).map((o) => o.id) : []}
      emGrade
    />
    <Explicacao titulo="Sobre os adicionais">
      O preço daqui soma na mensalidade. Um plano pode cobrar um preço próprio, definido em Planos.
    </Explicacao>
  </>
);

export default async function Adicionais({ searchParams }: { searchParams: Promise<{ id?: string; novo?: string }> }) {
  const { id, novo } = await searchParams;
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("adicionais").select("*, plano_adicionais(preco_centavos)").order("nome");
  const todos = data ?? [];
  const criando = novo !== undefined || todos.length === 0;
  const escolhido = criando ? undefined : (todos.find((a) => a.id === id) ?? todos[0]);

  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Adicionais" }]} />
      <CabecalhoDaPagina
        titulo="Adicionais"
        descricao="Serviços extras que somam na mensalidade."
        acoes={
          <Link className="botao" href={`${AQUI}?novo`}>
            <Icone nome="mais" tamanho={18} />
            Novo adicional
          </Link>
        }
      />
      <ListaEDetalhe
        rotulo="Adicionais"
        escolheu={!!id || criando}
        voltar={{ href: AQUI, rotulo: "Todos os adicionais" }}
        itens={todos.map((a) => {
          const diferentes = a.plano_adicionais.filter((p) => p.preco_centavos !== a.preco_centavos).length;
          return (
            <ItemDaLista
              key={a.id}
              href={`${AQUI}?id=${a.id}`}
              atual={a.id === escolhido?.id}
              icone="estrela"
              titulo={a.nome}
              selo={a.preco_centavos ? `${reais(a.preco_centavos)}/mês` : "Sem custo"}
              resumo={diferentes ? "Algum plano cobra um preço próprio" : "Mesmo preço em todos os planos"}
            />
          );
        })}
      >
        {escolhido ? (
          <section className="cartao" key={escolhido.id}>
            <TopoDoDetalhe icone="estrela" titulo={escolhido.nome} descricao="Edite o nome, o preço por mês e com quem ele não combina." />
            <Formulario acao={salvarAdicional.bind(null, escolhido.id)} botao="Salvar alterações" cancelar="desfazer" classe="no-detalhe">
              <Campos adicional={escolhido} todos={todos} />
            </Formulario>
            <Excluir tipo="adicionais" id={escolhido.id} nome={escolhido.nome} rotulo="Excluir adicional" />
          </section>
        ) : (
          <section className="cartao" key={`novo-${todos.length}`}>
            <TopoDoDetalhe icone="estrela" titulo="Novo adicional" descricao="Dê um nome, o preço por mês e diga com quem ele não combina." />
            <Formulario acao={salvarAdicional.bind(null, null)} botao="Criar adicional" cancelar={AQUI} classe="no-detalhe">
              <Campos todos={todos} />
            </Formulario>
          </section>
        )}
      </ListaEDetalhe>
    </>
  );
}
