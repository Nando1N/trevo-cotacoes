import type { Tables } from "@/banco/tipos";
import { Campo, Dinheiro } from "./formulario";

export const CamposDaTabela = ({
  tabela: t,
  regionais,
  listas,
}: {
  tabela?: Tables<"tabelas">;
  regionais?: { id: string; nome: string }[];
  listas: string[];
}) => (
  <div className="grade-campos">
    <Campo rotulo="Nome" classe="dobro">
      <input name="nome" required defaultValue={t?.nome} />
    </Campo>
    {regionais && (
      <Campo rotulo="Regional">
        <select name="regional_id" required>
          {regionais.map((r) => (
            <option key={r.id} value={r.id}>
              {r.nome}
            </option>
          ))}
        </select>
      </Campo>
    )}
    <Campo rotulo="Vale desde">
      <input name="vigente_de" type="date" required defaultValue={t?.vigente_de} />
    </Campo>
    <Campo rotulo="Vale até (opcional)" dica="Em branco, vale até outra começar.">
      <input name="vigente_ate" type="date" defaultValue={t?.vigente_ate ?? ""} />
    </Campo>
    <Campo rotulo="Adesão padrão" dica="Para as faixas sem adesão própria.">
      <Dinheiro nome="adesao_padrao_centavos" required valor={t?.adesao_padrao_centavos ?? null} />
    </Campo>
    <Campo rotulo="Lista de veículos" dica="Diz quais modelos a tabela cobre.">
      <select name="lista_id" defaultValue={t?.lista_id}>
        {listas.map((l) => (
          <option key={l}>{l}</option>
        ))}
      </select>
    </Campo>
  </div>
);
