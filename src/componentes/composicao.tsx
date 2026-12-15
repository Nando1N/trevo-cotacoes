"use client";

import { useState, useTransition } from "react";
import { salvarComposicao } from "@/app/(sistema)/configuracao/acoes";
import { Dinheiro, type Retorno } from "./formulario";

type Dados = {
  atende: boolean;
  servicos: { id: string; detalhe: string | null }[];
  adicionais: { id: string; preco_centavos: number | null }[];
};

/** O que o plano inclui numa regional. Nada é gravado até salvar. */
export function Composicao({
  plano,
  regional,
  inicial,
  outras,
  servicos,
  adicionais,
}: {
  plano: string;
  regional: { id: string; nome: string };
  inicial: Dados;
  outras: { nome: string; composicao: Dados }[];
  servicos: { id: string; nome: string }[];
  adicionais: { id: string; nome: string; preco_centavos: number }[];
}) {
  const [dados, setDados] = useState(inicial);
  const [retorno, setRetorno] = useState<Retorno>(null);
  const [salvando, salvar] = useTransition();
  const nomeDo = new Map(servicos.map((s) => [s.id, s.nome]));
  const fora = servicos.filter((s) => !dados.servicos.some((x) => x.id === s.id));

  function mudar(parte: Partial<Dados>) {
    setRetorno(null);
    setDados((d) => ({ ...d, ...parte }));
  }

  function trocarDeLugar(i: number, para: number) {
    const ordem = [...dados.servicos];
    [ordem[i], ordem[para]] = [ordem[para], ordem[i]];
    mudar({ servicos: ordem });
  }

  function enviar() {
    if (dados.adicionais.some((a) => a.preco_centavos === null)) {
      return setRetorno({ erro: "Todo adicional marcado precisa de preço. Use 0,00 se não tiver custo." });
    }
    salvar(async () =>
      setRetorno(
        await salvarComposicao(plano, regional.id, {
          ...dados,
          adicionais: dados.adicionais.map((a) => ({ id: a.id, preco_centavos: a.preco_centavos! })),
        }),
      ),
    );
  }

  return (
    <div className="formulario">
      <div className="titulo-acao">
        <label className="marcar">
          <input type="checkbox" checked={dados.atende} onChange={(e) => mudar({ atende: e.target.checked })} />
          <span>Este plano é vendido na regional {regional.nome}</span>
        </label>
        {outras.length > 0 && (
          <select
            aria-label="Copiar de outra regional"
            className="copiar"
            value=""
            onChange={(e) => {
              const o = outras.find((x) => x.nome === e.target.value);
              if (o) mudar(o.composicao);
            }}
          >
            <option value="">Copiar de outra regional</option>
            {outras.map((o) => (
              <option key={o.nome}>{o.nome}</option>
            ))}
          </select>
        )}
      </div>

      {dados.atende && (
        <div className="duas">
          <div className="pilha">
            <h3>{dados.servicos.length} serviços, na ordem da proposta</h3>
            <ol className="ordenar">
              {dados.servicos.map((s, i) => (
                <li key={s.id}>
                  <span>{nomeDo.get(s.id)}</span>
                  <input
                    aria-label={`Detalhe de ${nomeDo.get(s.id)}`}
                    placeholder="Detalhe (opcional)"
                    value={s.detalhe ?? ""}
                    onChange={(e) =>
                      mudar({
                        servicos: dados.servicos.map((x) =>
                          x.id === s.id ? { ...x, detalhe: e.target.value || null } : x,
                        ),
                      })
                    }
                  />
                  <span className="ordenar-botoes">
                    <button
                      type="button"
                      aria-label={`Subir ${nomeDo.get(s.id)}`}
                      disabled={i === 0}
                      onClick={() => trocarDeLugar(i, i - 1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      aria-label={`Descer ${nomeDo.get(s.id)}`}
                      disabled={i === dados.servicos.length - 1}
                      onClick={() => trocarDeLugar(i, i + 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      aria-label={`Tirar ${nomeDo.get(s.id)}`}
                      onClick={() => mudar({ servicos: dados.servicos.filter((x) => x.id !== s.id) })}
                    >
                      Tirar
                    </button>
                  </span>
                </li>
              ))}
            </ol>
            {fora.length > 0 && (
              <select
                aria-label="Incluir serviço"
                value=""
                onChange={(e) =>
                  e.target.value && mudar({ servicos: [...dados.servicos, { id: e.target.value, detalhe: null }] })
                }
              >
                <option value="">Incluir serviço</option>
                {fora.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nome}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="pilha">
            <h3>Adicionais que oferece</h3>
            <ul className="linhas">
              {adicionais.map((a) => {
                const marcado = dados.adicionais.find((x) => x.id === a.id);
                return (
                  <li key={a.id}>
                    <label className="marcar">
                      <input
                        type="checkbox"
                        checked={!!marcado}
                        onChange={(e) =>
                          mudar({
                            adicionais: e.target.checked
                              ? [...dados.adicionais, { id: a.id, preco_centavos: a.preco_centavos }]
                              : dados.adicionais.filter((x) => x.id !== a.id),
                          })
                        }
                      />
                      <span>{a.nome}</span>
                    </label>
                    {marcado && (
                      <Dinheiro
                        aria-label={`Preço de ${a.nome}`}
                        valor={marcado.preco_centavos}
                        aoMudar={(v) =>
                          mudar({
                            adicionais: dados.adicionais.map((x) => (x.id === a.id ? { ...x, preco_centavos: v } : x)),
                          })
                        }
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
      {retorno && (
        <p className={`recado ${retorno.erro ? "erro" : "ok"}`} role={retorno.erro ? "alert" : "status"}>
          {retorno.erro ?? retorno.ok}
        </p>
      )}
      <div className="acoes">
        <button type="button" className="botao" disabled={salvando} onClick={enviar}>
          {salvando ? "Salvando…" : `Salvar ${regional.nome}`}
        </button>
      </div>
    </div>
  );
}
