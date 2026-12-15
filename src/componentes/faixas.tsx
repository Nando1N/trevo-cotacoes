"use client";

import { useState, useTransition, type CSSProperties } from "react";
import { salvarFaixas } from "@/app/(sistema)/configuracao/acoes";
import { dividirMeioPraCima } from "@/motor/dinheiro";
import { Dinheiro, type Retorno } from "./formulario";

type Faixa = {
  fipe_de_centavos: number | null;
  fipe_ate_centavos: number | null;
  adesao_centavos: number | null;
  participacao_centavos: number | null;
  participacao_bps: number | null;
  cobra_rastreador: boolean;
  mensalidades: Record<string, number>;
};
type Linha = Faixa & { chave: number; percentual: boolean };

const bpsDe = (texto: string) => {
  const n = Number(texto.replace(",", "."));
  return texto.trim() && Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n * 100) : null;
};

/** Editor das faixas de uma categoria. Nada é gravado até salvar. */
export function Faixas({
  tabela,
  categoria,
  planos,
  iniciais,
}: {
  tabela: string;
  categoria: { id: string; nome: string };
  planos: { id: string; nome: string }[];
  iniciais: Faixa[];
}) {
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    iniciais.map((f, i) => ({ ...f, chave: i, percentual: f.participacao_bps !== null })),
  );
  const [reajuste, setReajuste] = useState("");
  const [retorno, setRetorno] = useState<Retorno>(null);
  const [salvando, salvar] = useTransition();

  const mudar = (chave: number, parte: Partial<Linha>) => {
    setRetorno(null);
    setLinhas((l) => l.map((f) => (f.chave === chave ? { ...f, ...parte } : f)));
  };

  /** A faixa nova começa um centavo depois da última e repete as condições dela. */
  function incluir() {
    const ultima = linhas.at(-1);
    const fim = ultima?.fipe_ate_centavos ?? null;
    setRetorno(null);
    setLinhas([
      ...linhas,
      {
        chave: Math.max(-1, ...linhas.map((l) => l.chave)) + 1,
        fipe_de_centavos: !ultima ? 0 : fim === null ? null : fim + 1,
        fipe_ate_centavos: null,
        adesao_centavos: ultima?.adesao_centavos ?? null,
        participacao_centavos: ultima?.participacao_centavos ?? null,
        participacao_bps: ultima?.participacao_bps ?? null,
        percentual: ultima?.percentual ?? true,
        cobra_rastreador: ultima?.cobra_rastreador ?? false,
        mensalidades: {},
      },
    ]);
  }

  function reajustar() {
    const limpo = reajuste.trim().replace(",", ".");
    const bps = Math.round(Number(limpo) * 100);
    if (!limpo || !Number.isFinite(bps) || bps < -9000 || bps > 10_000) {
      return setRetorno({ erro: "Informe um percentual entre -90 e 100. Exemplo: 4,5." });
    }
    setLinhas((l) =>
      l.map((f) => ({
        ...f,
        mensalidades: Object.fromEntries(
          Object.entries(f.mensalidades).map(([p, v]) => [p, dividirMeioPraCima(v * (10_000 + bps), 10_000)]),
        ),
      })),
    );
    setReajuste("");
    setRetorno({ ok: "Mensalidades recalculadas na tela. Confira e salve para valer." });
  }

  function enviar() {
    const faixas = linhas.map((f) => ({
      fipe_de_centavos: f.fipe_de_centavos,
      fipe_ate_centavos: f.fipe_ate_centavos,
      adesao_centavos: f.adesao_centavos,
      participacao_centavos: f.percentual ? null : f.participacao_centavos,
      participacao_bps: f.percentual ? f.participacao_bps : null,
      cobra_rastreador: f.cobra_rastreador,
      mensalidades: f.mensalidades,
    }));
    const incompleta = faixas.findIndex(
      (f) =>
        f.fipe_de_centavos === null ||
        f.fipe_ate_centavos === null ||
        f.fipe_ate_centavos < f.fipe_de_centavos ||
        (f.participacao_centavos === null && f.participacao_bps === null),
    );
    if (incompleta >= 0) {
      return setRetorno({ erro: `Confira a faixa ${incompleta + 1}: falta um valor ou o fim é menor que o começo.` });
    }
    salvar(async () =>
      setRetorno(await salvarFaixas(tabela, categoria.id, faixas as Parameters<typeof salvarFaixas>[2])),
    );
  }

  return (
    <div className="formulario">
      <p className="suave">
        As duas pontas pertencem à faixa. O fim da última é o teto de {categoria.nome}: acima dele, não cota. Plano sem
        mensalidade não aparece naquela faixa.
      </p>
      {linhas.length > 0 && (
        <div className="acoes reajuste">
          <label htmlFor="reajuste">Reajustar todas as mensalidades em</label>
          <span className="reajuste-valor">
            <input
              id="reajuste"
              inputMode="decimal"
              placeholder="4,5"
              value={reajuste}
              onChange={(e) => setReajuste(e.target.value)}
            />
            %
          </span>
          <button type="button" className="botao claro pequeno" onClick={reajustar}>
            Aplicar na tela
          </button>
        </div>
      )}
      <ol className="faixas" style={{ "--planos": Math.max(1, planos.length) } as CSSProperties}>
        {linhas.map((f, i) => (
          <li key={f.chave}>
            <label>
              <span>FIPE de</span>
              <Dinheiro valor={f.fipe_de_centavos} aoMudar={(v) => mudar(f.chave, { fipe_de_centavos: v })} />
            </label>
            <label>
              <span>até</span>
              <Dinheiro valor={f.fipe_ate_centavos} aoMudar={(v) => mudar(f.chave, { fipe_ate_centavos: v })} />
            </label>
            {planos.map((p) => (
              <label key={p.id}>
                <span>{p.nome}</span>
                <Dinheiro
                  valor={f.mensalidades[p.id] ?? null}
                  placeholder="Não vende"
                  aoMudar={(v) => {
                    const mensalidades = { ...f.mensalidades };
                    if (v === null) delete mensalidades[p.id];
                    else mensalidades[p.id] = v;
                    mudar(f.chave, { mensalidades });
                  }}
                />
              </label>
            ))}
            <div className="faixa-participacao">
              <label>
                <span>Participação</span>
                <select
                  aria-label={`Tipo de participação da faixa ${i + 1}`}
                  value={f.percentual ? "percentual" : "fixa"}
                  onChange={(e) => mudar(f.chave, { percentual: e.target.value === "percentual" })}
                >
                  <option value="fixa">Fixa</option>
                  <option value="percentual">% FIPE</option>
                </select>
              </label>
              {f.percentual ? (
                <Percentual bps={f.participacao_bps} aoMudar={(v) => mudar(f.chave, { participacao_bps: v })} />
              ) : (
                <Dinheiro
                  aria-label={`Valor da participação da faixa ${i + 1}`}
                  valor={f.participacao_centavos}
                  aoMudar={(v) => mudar(f.chave, { participacao_centavos: v })}
                />
              )}
            </div>
            <label>
              <span>Adesão</span>
              <Dinheiro
                valor={f.adesao_centavos}
                placeholder="Padrão"
                aoMudar={(v) => mudar(f.chave, { adesao_centavos: v })}
              />
            </label>
            <label className="marcar">
              <input
                type="checkbox"
                checked={f.cobra_rastreador}
                onChange={(e) => mudar(f.chave, { cobra_rastreador: e.target.checked })}
              />
              <span>Rastreador</span>
            </label>
            <button
              type="button"
              className="texto-botao"
              aria-label={`Tirar a faixa ${i + 1}`}
              onClick={() => {
                setRetorno(null);
                setLinhas(linhas.filter((x) => x.chave !== f.chave));
              }}
            >
              Tirar
            </button>
          </li>
        ))}
      </ol>
      {!linhas.length && <p className="vazio">Nenhuma faixa. Sem faixa, esta categoria fica fora da tabela.</p>}
      <div className="salvar-fixo">
        {retorno && (
          <p className={`recado ${retorno.erro ? "erro" : "ok"}`} role={retorno.erro ? "alert" : "status"}>
            {retorno.erro ?? retorno.ok}
          </p>
        )}
        <div className="acoes">
          <button type="button" className="botao" disabled={salvando} onClick={enviar}>
            {salvando ? "Salvando…" : `Salvar faixas de ${categoria.nome}`}
          </button>
          <button type="button" className="botao claro" onClick={incluir}>
            Incluir faixa
          </button>
        </div>
      </div>
    </div>
  );
}

function Percentual({ bps, aoMudar }: { bps: number | null; aoMudar: (bps: number | null) => void }) {
  const [texto, setTexto] = useState(bps === null ? "" : (bps / 100).toLocaleString("pt-BR"));
  return (
    <input
      aria-label="Percentual da participação"
      inputMode="decimal"
      value={texto}
      onChange={(e) => {
        setTexto(e.target.value);
        aoMudar(bpsDe(e.target.value));
      }}
    />
  );
}
