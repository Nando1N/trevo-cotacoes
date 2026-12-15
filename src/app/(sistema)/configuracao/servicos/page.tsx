import { bancoDoUsuario } from "@/banco/servidor";
import type { Tables } from "@/banco/tipos";
import { Cadastro, TopoDaConfiguracao } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Formulario } from "@/componentes/formulario";
import { salvarServico } from "../acoes";

export const metadata = { title: "Serviços" };

const Campos = ({ servico: s }: { servico?: Tables<"servicos"> }) => (
  <div className="grade-campos">
    <Campo rotulo="Nome" classe="dobro" dica="É assim que o cliente lê na proposta.">
      <input name="nome" required defaultValue={s?.nome} />
    </Campo>
    <Campo rotulo="Tipo">
      <select name="tipo" defaultValue={s?.tipo ?? "beneficio"}>
        <option value="beneficio">Benefício</option>
        <option value="assistencia">Assistência</option>
      </select>
    </Campo>
    <Campo rotulo="Observação interna (opcional)" classe="largo">
      <input name="descricao" defaultValue={s?.descricao ?? ""} />
    </Campo>
  </div>
);

export default async function Servicos() {
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("servicos").select("*, plano_servicos(plano_id)").order("nome");
  return (
    <>
      <TopoDaConfiguracao titulo="Serviços">
        O que a proteção cobre e oferece. Quem recebe cada serviço se escolhe em Planos.
      </TopoDaConfiguracao>
      <section className="cartao cadastros">
        {data?.map(({ plano_servicos, ...s }) => (
          <Cadastro
            key={s.id}
            titulo={s.nome}
            resumo={s.descricao}
            etiqueta={
              plano_servicos.length ? (
                <span className="etiqueta">{s.tipo === "assistencia" ? "Assistência" : "Benefício"}</span>
              ) : (
                <span className="etiqueta alerta">Em nenhum plano</span>
              )
            }
          >
            <Formulario acao={salvarServico.bind(null, s.id)}>
              <Campos servico={s} />
            </Formulario>
            <Excluir tipo="servicos" id={s.id} nome={s.nome} />
          </Cadastro>
        ))}
        <Cadastro key={`novo-${data?.length}`} novo titulo="Novo serviço">
          <Formulario acao={salvarServico.bind(null, null)} botao="Criar serviço">
            <Campos />
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
