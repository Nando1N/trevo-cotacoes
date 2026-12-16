"use client";

import { excluir } from "@/app/(sistema)/configuracao/acoes";
import { Icone } from "@/ds/icone";
import { Formulario } from "./formulario";

export function Excluir({
  tipo,
  id,
  nome,
  rotulo = "Excluir",
}: {
  tipo: Parameters<typeof excluir>[0];
  id: string;
  nome: string;
  /** Texto do botão: "Excluir regional". */
  rotulo?: string;
}) {
  return (
    <Formulario
      acao={() => excluir(tipo, id)}
      botao={
        <>
          <Icone nome="lixeira" tamanho={16} />
          {rotulo}
        </>
      }
      variante="perigo pequeno"
      classe="excluir"
      confirmar={`Excluir ${nome}? Não dá para desfazer.`}
    />
  );
}
