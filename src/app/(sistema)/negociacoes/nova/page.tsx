import { basesDe } from "@/banco/bases";
import { exigirPerfil } from "@/banco/sessao";
import { FormularioNegociacao } from "@/componentes/formulario-negociacao";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import { criarNegociacao } from "../acoes";

export const metadata = { title: "Nova negociação" };

export default async function NovaNegociacao() {
  const perfil = await exigirPerfil();
  return (
    <>
      <Trilha passos={[{ rotulo: "Negociações", href: "/negociacoes" }, { rotulo: "Nova negociação" }]} />
      <CabecalhoDaPagina titulo="Nova negociação" descricao="Cadastre o cliente e o veículo para comparar os planos de proteção." />
      <FormularioNegociacao
        acao={criarNegociacao}
        bases={await basesDe(perfil)}
        base={perfil.base_id}
        cancelar="/negociacoes"
        botao={
          <>
            Salvar e ver os planos
            <Icone nome="seta" tamanho={18} />
          </>
        }
      />
    </>
  );
}
