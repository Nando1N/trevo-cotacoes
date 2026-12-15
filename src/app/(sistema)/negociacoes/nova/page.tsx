import { basesDe } from "@/banco/bases";
import { exigirPerfil } from "@/banco/sessao";
import { FormularioNegociacao } from "@/componentes/formulario-negociacao";
import { criarNegociacao } from "../acoes";

export const metadata = { title: "Nova negociação" };

export default async function NovaNegociacao() {
  const perfil = await exigirPerfil();
  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>Nova negociação</h1>
          <p>Cliente e veículo. Na próxima tela você compara os planos.</p>
        </div>
      </div>
      <FormularioNegociacao
        acao={criarNegociacao}
        bases={await basesDe(perfil)}
        base={perfil.base_id}
        botao="Salvar e ver os planos"
      />
    </>
  );
}
