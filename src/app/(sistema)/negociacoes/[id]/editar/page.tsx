import { notFound } from "next/navigation";
import { basesDe } from "@/banco/bases";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { FormularioNegociacao } from "@/componentes/formulario-negociacao";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { editarNegociacao } from "../../acoes";

export const metadata = { title: "Editar negociação" };

export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const perfil = await exigirPerfil();
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("negociacoes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return (
    <>
      <Trilha
        passos={[
          { rotulo: "Funil", href: "/negociacoes" },
          { rotulo: data.cliente_nome, href: `/negociacoes/${id}` },
          { rotulo: "Editar" },
        ]}
      />
      <CabecalhoDaPagina
        titulo="Editar cliente e veículo"
        descricao="As cotações já geradas não mudam. Se o veículo mudou, gere uma nova."
      />
      <FormularioNegociacao
        acao={editarNegociacao.bind(null, id)}
        inicial={data}
        bases={await basesDe(perfil)}
        base={data.base_id}
        botao="Salvar alterações"
        cancelar={`/negociacoes/${id}`}
      />
    </>
  );
}
