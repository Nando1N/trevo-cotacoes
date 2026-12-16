import Link from "next/link";
import { notFound } from "next/navigation";
import { basesDe } from "@/banco/bases";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { FormularioNegociacao } from "@/componentes/formulario-negociacao";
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
      <div className="cabecalho">
        <div>
          <Link className="voltar" href={`/negociacoes/${id}`}>
            Voltar para a negociação
          </Link>
          <h1>Editar cliente e veículo</h1>
          <p>As cotações já geradas não mudam. Se o veículo mudou, gere uma nova.</p>
        </div>
      </div>
      <FormularioNegociacao
        acao={editarNegociacao.bind(null, id)}
        inicial={data}
        bases={await basesDe(perfil)}
        base={data.base_id}
        botao="Salvar"
        cancelar={`/negociacoes/${id}`}
      />
    </>
  );
}
