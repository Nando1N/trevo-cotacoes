"use client";

import { useRef, useState, useTransition } from "react";
import { gerarCotacao, verPrevia } from "@/app/(sistema)/negociacoes/acoes";
import type { Escolhas } from "@/cotacao/retrato";
import { dia, percentual, reais } from "@/formato";
import type { PlanoCotado, ResultadoDaCotacao } from "@/motor/tipos";
import { Campo, Dinheiro } from "./formulario";
import { TopoDoCartao } from "./topo-do-cartao";

const CUPONS = [null, 5, 10, 15];

export function Cotador({
  id,
  iniciais,
  primeira,
}: {
  id: string;
  iniciais: Escolhas;
  primeira: ResultadoDaCotacao;
}) {
  const [escolhas, setEscolhas] = useState(iniciais);
  const [resultado, setResultado] = useState(primeira);
  // Um erro de escolha (dois adicionais que não combinam) não pode apagar os planos da tela.
  const [planos, setPlanos] = useState(primeira.status === "ok" ? primeira : null);
  const [falha, setFalha] = useState("");
  const [calculando, calcular] = useTransition();
  const [gerando, gerar] = useTransition();
  const vez = useRef(0);

  function receber(r: ResultadoDaCotacao) {
    setResultado(r);
    if (r.status === "ok") setPlanos(r);
    else if (r.status === "fora_da_tabela") setPlanos(null);
  }

  function mudar(parte: Partial<Escolhas>) {
    const novas = { ...escolhas, ...parte };
    setEscolhas(novas);
    setFalha("");
    const minha = ++vez.current;
    calcular(async () => {
      try {
        const r = await verPrevia(id, novas);
        if (minha === vez.current) receber(r);
      } catch {
        if (minha === vez.current) setFalha("A conexão falhou. Mude qualquer opção para calcular de novo.");
      }
    });
  }

  function marcarAdicional(plano: string, adicional: string, marcado: boolean) {
    const atuais = escolhas.adicionais[plano] ?? [];
    const novos = marcado ? [...atuais, adicional] : atuais.filter((a) => a !== adicional);
    mudar({ adicionais: { ...escolhas.adicionais, [plano]: novos } });
  }

  function combinarAdesao(plano: string, centavos: number | null) {
    const adesoes = { ...escolhas.adesoes };
    if (centavos === null) delete adesoes[plano];
    else adesoes[plano] = centavos;
    mudar({ adesoes });
  }

  function confirmar() {
    setFalha("");
    gerar(async () => {
      const r = await gerarCotacao(id, escolhas, resultado);
      if (r?.erro) {
        setFalha(r.erro);
        if (r.resultado) receber(r.resultado);
      }
    });
  }

  const ocupado = calculando || gerando;
  const escolhido = planos?.planos.find((p) => p.id === escolhas.plano);
  const contagem = new Map<string, number>();
  planos?.planos.forEach((p) => p.servicos.forEach((s) => contagem.set(s, (contagem.get(s) ?? 0) + 1)));
  const exclusivo = (servico: string) => (planos?.planos.length ?? 0) > 1 && contagem.get(servico) === 1;

  return (
    <div className="cotador">
      <div className="pilha">
        {resultado.status === "fora_da_tabela" && (
          <section className="cartao fora">
            <span className="etiqueta alerta">Fora da tabela</span>
            <h2>{resultado.mensagem}</h2>
            <p>
              {resultado.motivo === "nao_coberto"
                ? "A marca e o modelo não estão na lista que a tabela cobre. Confira se o nome está como na FIPE antes de registrar."
                : "Confira os dados do veículo antes de registrar."}{" "}
              Registrar guarda o motivo no histórico do cliente.
            </p>
          </section>
        )}
        {resultado.status === "erro" && (
          <p className="recado erro" role="alert">
            {resultado.mensagem}
          </p>
        )}
        {planos && (
          <div className="planos" aria-busy={ocupado}>
            {planos.planos.map((p) => (
              <Plano
                key={p.id}
                plano={p}
                escolhido={p.id === escolhas.plano}
                marcados={escolhas.adicionais[p.id] ?? []}
                adesao={escolhas.adesoes[p.id] ?? null}
                exclusivo={exclusivo}
                aoEscolher={() => mudar({ plano: p.id })}
                aoMarcar={(a, v) => marcarAdicional(p.id, a, v)}
                aoCombinar={(c) => combinarAdesao(p.id, c)}
              />
            ))}
          </div>
        )}
      </div>

      <aside className="cartao resumo">
        <TopoDoCartao icone={planos ? "documento" : "alerta"} titulo={planos ? "Resumo" : "Registro"} />
        {planos && (
          <>
            <fieldset className="opcoes">
              <legend>Cupom na mensalidade</legend>
              {CUPONS.map((c) => (
                <label key={c ?? 0}>
                  <input
                    type="radio"
                    name="cupom"
                    checked={escolhas.cupom_pct === c}
                    onChange={() => mudar({ cupom_pct: c })}
                  />
                  {c ? `${c}%` : "Sem"}
                </label>
              ))}
            </fieldset>
            <dl className="conta">
              <div className="conta-total">
                <dt>{escolhido ? `${escolhido.nome}, por mês` : "Nenhum plano escolhido"}</dt>
                <dd>{escolhido ? reais(escolhido.mensalidade_final_centavos) : "–"}</dd>
              </div>
              <div>
                <dt>Adesão, uma vez</dt>
                <dd>{reais(escolhido?.adesao_final_centavos ?? planos.adesao_original_centavos)}</dd>
              </div>
              <div>
                <dt>
                  Participação, se houver evento
                  {planos.participacao.bps !== null && <small>{percentual(planos.participacao.bps)} da FIPE</small>}
                </dt>
                <dd>{reais(planos.participacao.valor_centavos)}</dd>
              </div>
              <div>
                <dt>Rastreador</dt>
                <dd>{planos.cobra_rastreador ? "Exigido" : "Não exigido"}</dd>
              </div>
              <div>
                <dt>Proposta válida até</dt>
                <dd>{dia(planos.valida_ate)}</dd>
              </div>
            </dl>
          </>
        )}
        <Campo rotulo="Data da cotação" dica="Define a tabela vigente e a validade.">
          <input type="date" value={escolhas.data} onChange={(e) => e.target.value && mudar({ data: e.target.value })} />
        </Campo>
        {resultado.status !== "erro" && (
          <p className="suave">
            <small>
              {[resultado.tabela.nome, resultado.categoria?.nome].filter(Boolean).join(", ")}
              {resultado.status === "ok" &&
                `, faixa de ${reais(resultado.faixa.de_centavos)} a ${reais(resultado.faixa.ate_centavos)}`}
            </small>
          </p>
        )}
        {falha && (
          <p className="recado erro" role="alert">
            {falha}
          </p>
        )}
        <button className="botao" disabled={ocupado || resultado.status === "erro"} onClick={confirmar}>
          {gerando ? "Gerando…" : resultado.status === "fora_da_tabela" ? "Registrar fora da tabela" : "Gerar cotação"}
        </button>
        {planos && (
          <p className="suave">
            <small>
              {escolhas.plano
                ? "Depois de gerada, a cotação não muda. Para outro valor, gere uma nova."
                : "Sem plano escolhido, a proposta mostra todos e o cliente decide."}
            </small>
          </p>
        )}
      </aside>
    </div>
  );
}

function Plano({
  plano: p,
  escolhido,
  marcados,
  adesao,
  exclusivo,
  aoEscolher,
  aoMarcar,
  aoCombinar,
}: {
  plano: PlanoCotado;
  escolhido: boolean;
  marcados: string[];
  adesao: number | null;
  exclusivo: (servico: string) => boolean;
  aoEscolher: () => void;
  aoMarcar: (adicional: string, marcado: boolean) => void;
  aoCombinar: (centavos: number | null) => void;
}) {
  const [combinando, setCombinando] = useState(false);
  return (
    <article className={`plano ${escolhido ? "escolhido" : ""}`}>
      <header>
        <h2>{p.nome}</h2>
        {p.descricao && <p className="suave">{p.descricao}</p>}
      </header>
      <p className="preco">
        {reais(p.mensalidade_final_centavos)}
        <small>/mês</small>
      </p>
      {p.mensalidade_final_centavos !== p.mensalidade_original_centavos && (
        <dl className="conta">
          <div>
            <dt>Tabela</dt>
            <dd>{reais(p.mensalidade_original_centavos)}</dd>
          </div>
          {p.adicionais_centavos > 0 && (
            <div>
              <dt>Adicionais</dt>
              <dd>+ {reais(p.adicionais_centavos)}</dd>
            </div>
          )}
          {p.desconto_centavos > 0 && (
            <div>
              <dt>Cupom de {p.cupom_pct}%</dt>
              <dd>− {reais(p.desconto_centavos)}</dd>
            </div>
          )}
        </dl>
      )}
      <button type="button" className={`botao ${escolhido ? "" : "claro"}`} aria-pressed={escolhido} onClick={aoEscolher}>
        {escolhido ? "Plano escolhido" : `Escolher ${p.nome}`}
      </button>

      <div className="plano-parte">
        <h3>Adesão</h3>
        <p className="numeros">
          {reais(p.adesao_final_centavos)}
          {p.adesao_final_centavos !== p.adesao_original_centavos && (
            <small className="suave"> (tabela: {reais(p.adesao_original_centavos)})</small>
          )}
        </p>
        {combinando ? (
          <div className="acoes">
            <Dinheiro
              aria-label={`Adesão combinada do ${p.nome}`}
              valor={adesao}
              aoMudar={aoCombinar}
              placeholder={(p.adesao_original_centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            />
            <button
              type="button"
              className="texto-botao"
              onClick={() => {
                setCombinando(false);
                if (adesao !== null) aoCombinar(null);
              }}
            >
              Usar a da tabela
            </button>
          </div>
        ) : (
          <button type="button" className="texto-botao" onClick={() => setCombinando(true)}>
            Combinar outro valor
          </button>
        )}
      </div>

      {p.adicionais.length > 0 && (
        <fieldset className="plano-parte">
          <legend>Adicionais</legend>
          {p.adicionais.map((a) => (
            <label className="marcar" key={a.id}>
              <input
                type="checkbox"
                checked={marcados.includes(a.id)}
                onChange={(e) => aoMarcar(a.id, e.target.checked)}
              />
              <span>{a.nome}</span>
              <b className="numeros">{a.preco_centavos ? `+ ${reais(a.preco_centavos)}` : "Sem custo"}</b>
            </label>
          ))}
        </fieldset>
      )}

      <div className="plano-parte">
        <h3>{p.servicos.length} serviços</h3>
        {p.servicos.some(exclusivo) && <small className="suave">Em negrito, o que muda de um plano para o outro.</small>}
        <ul className="servicos">
          {p.servicos.map((s) => (
            <li key={s} className={exclusivo(s) ? "exclusivo" : ""}>
              {s}
              {exclusivo(s) && <span className="so-leitor"> (só neste plano)</span>}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
