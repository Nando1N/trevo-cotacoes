"use client";

import { useState, useTransition } from "react";
import { type Conferido, conferir } from "@/app/(sistema)/configuracao/conferencia/acoes";
import { reais } from "@/formato";
import { Campo } from "./formulario";

const mostrar = (campo: string, v: unknown) =>
  typeof v === "number" && campo.endsWith("centavos") ? reais(v) : v === undefined ? "não veio" : JSON.stringify(v);

export function ResultadoDaConferencia({ casos }: { casos: Conferido[] }) {
  const comEsperado = casos.filter((c) => c.diferencas);
  const certos = comEsperado.filter((c) => !c.diferencas!.length).length;
  return (
    <>
      {comEsperado.length > 0 && (
        <p className={`recado ${certos === comEsperado.length ? "ok" : "erro"}`} role="status">
          {certos} de {comEsperado.length} {comEsperado.length === 1 ? "caso bate" : "casos batem"} ao centavo.
        </p>
      )}
      <div className="cadastros">
        {casos.map((c, i) => (
          <details className="cadastro" key={`${c.id}-${i}`} open={!!c.diferencas?.length}>
            <summary>
              <span>
                <b>{c.id}</b> <small>{c.titulo}</small>
              </span>
              <span className={`etiqueta ${!c.diferencas ? "" : c.diferencas.length ? "vermelha" : "verde"}`}>
                {!c.diferencas ? "Calculado" : c.diferencas.length ? `${c.diferencas.length} diferença(s)` : "Bate"}
              </span>
            </summary>
            <div className="cadastro-corpo">
              {!!c.diferencas?.length && (
                <table className="lista">
                  <thead>
                    <tr>
                      <th>Campo</th>
                      <th>Esperado</th>
                      <th>Obtido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.diferencas.map((d) => (
                      <tr key={d.campo}>
                        <td data-rotulo="Campo">{d.campo}</td>
                        <td data-rotulo="Esperado">{mostrar(d.campo, d.esperado)}</td>
                        <td data-rotulo="Obtido">{mostrar(d.campo, d.obtido)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <pre>{JSON.stringify(c.obtido, null, 2)}</pre>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}

export function CasosColados() {
  const [texto, setTexto] = useState("");
  const [casos, setCasos] = useState<Conferido[] | null>(null);
  const [erro, setErro] = useState("");
  const [rodando, rodar] = useTransition();
  return (
    <form
      className="formulario"
      onSubmit={(e) => {
        e.preventDefault();
        setErro("");
        rodar(async () => {
          try {
            const r = await conferir(texto);
            if ("erro" in r) setErro(r.erro);
            setCasos("erro" in r ? null : r.casos);
          } catch {
            setErro("A conferência não terminou. Tente de novo.");
          }
        });
      }}
    >
      <Campo
        rotulo="Casos em JSON"
        dica="Um caso, uma lista ou o arquivo inteiro, no formato do dados.json. Sem o esperado, mostra só o resultado."
      >
        <textarea className="codigo" required spellCheck={false} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </Campo>
      {erro && (
        <p className="recado erro" role="alert">
          {erro}
        </p>
      )}
      <div className="acoes">
        <button className="botao" disabled={rodando}>
          {rodando ? "Conferindo…" : "Conferir"}
        </button>
      </div>
      {casos && <ResultadoDaConferencia casos={casos} />}
    </form>
  );
}
