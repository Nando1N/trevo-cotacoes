"use client";

import { excluir } from "@/app/(sistema)/configuracao/acoes";
import { Formulario } from "./formulario";

export function Excluir({ tipo, id, nome }: { tipo: Parameters<typeof excluir>[0]; id: string; nome: string }) {
  return (
    <Formulario
      acao={() => excluir(tipo, id)}
      botao="Excluir"
      variante="perigo pequeno"
      classe="excluir"
      confirmar={`Excluir ${nome}? Não dá para desfazer.`}
    />
  );
}
