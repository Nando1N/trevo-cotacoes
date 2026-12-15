import type { Tables } from "@/banco/tipos";
import { TIPOS } from "@/formato";
import { Campo } from "./formulario";

export const CamposDoPlano = ({ plano: p, ordem }: { plano?: Tables<"planos">; ordem: number }) => (
  <div className="grade-campos">
    <Campo rotulo="Nome">
      <input name="nome" required defaultValue={p?.nome} />
    </Campo>
    <Campo rotulo="Veículo">
      <select name="tipo_veiculo" defaultValue={p?.tipo_veiculo ?? "carro"}>
        {Object.entries(TIPOS).map(([id, nome]) => (
          <option key={id} value={id}>
            {nome}
          </option>
        ))}
      </select>
    </Campo>
    <Campo rotulo="Ordem na tela" dica="O menor aparece primeiro.">
      <input name="ordem" type="number" step={1} defaultValue={ordem} />
    </Campo>
    <Campo rotulo="Frase do plano (opcional)" classe="largo" dica="Aparece embaixo do nome, na proposta.">
      <input name="descricao" defaultValue={p?.descricao ?? ""} />
    </Campo>
  </div>
);
