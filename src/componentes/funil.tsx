"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState } from "react";
import { mudarEtapa } from "@/app/(sistema)/negociacoes/acoes";
import type { NegociacaoResumida } from "@/banco/negociacoes";
import { MenuSuspenso } from "@/ds/interativos";
import { ETAPAS, iniciais, palavrasDa, reais, semAcento } from "@/formato";
import { Icone } from "./icones";
import { LogoDaMontadora, nomeDaMarca } from "./montadora";
import { MudarEtapa } from "./mudar-etapa";
import "@/estilos/telas/funil.css";

/** Fichas por coluna antes do "Mostrar mais": a coluna não vira uma rolagem sem fim. */
export const POR_VEZ = 10;

export function Funil({
  negociacoes,
  mostrarVendedor,
}: {
  negociacoes: NegociacaoResumida[];
  mostrarVendedor: boolean;
}) {
  const [cartoes, mover] = useOptimistic(negociacoes, (atuais, m: { id: string; etapa: string }) =>
    atuais.map((n) => (n.id === m.id ? { ...n, etapa: m.etapa } : n)),
  );
  // No celular e no tablet aparece uma etapa por vez, começando pela primeira que tem alguém.
  const [visivel, setVisivel] = useState<string>(
    () => ETAPAS.find((e) => negociacoes.some((n) => n.etapa === e.id))?.id ?? "novo_lead",
  );
  const [levando, setLevando] = useState<string | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const [perdendo, setPerdendo] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [quantas, setQuantas] = useState<Record<string, number>>({});
  const [busca, setBusca] = useState("");

  // Cada palavra da busca precisa aparecer no nome, no veículo, na placa ou no vendedor, sem ligar para acento.
  const palavras = palavrasDa(busca);
  const achados = palavras.length
    ? cartoes.filter((n) => {
        const texto = semAcento(`${n.cliente_nome} ${n.marca} ${n.modelo} ${n.placa ?? ""} ${n.vendedor ?? ""}`);
        return palavras.every((p) => texto.includes(p));
      })
    : cartoes;
  const origem = cartoes.find((c) => c.id === levando)?.etapa;

  function soltar(etapa: string) {
    const n = cartoes.find((c) => c.id === levando);
    setSobre(null);
    setLevando(null);
    if (!n || n.etapa === etapa) return;
    // Perda pede motivo: o cartão fica onde está e pergunta.
    if (etapa === "perdida") return setPerdendo(n.id);
    startTransition(async () => {
      mover({ id: n.id, etapa });
      const r = await mudarEtapa(n.id, etapa);
      setErro(r?.erro ?? "");
    });
  }

  return (
    <>
      {erro && (
        <p className="recado erro" role="alert">
          {erro}
        </p>
      )}
      <div className="funil-barra">
        <div className="busca-funil" role="search">
          <label htmlFor="busca-funil" className="so-leitor">
            Buscar no funil por cliente, veículo, placa ou vendedor
          </label>
          <Icone nome="busca" tamanho={18} />
          <input
            id="busca-funil"
            type="search"
            placeholder="Buscar cliente, veículo ou placa"
            autoComplete="off"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        {palavras.length > 0 && (
          <p className="suave" role="status">
            {achados.length === 1 ? "1 negociação encontrada" : `${achados.length} negociações encontradas`}
          </p>
        )}
      </div>
      <div className="funil-etapas" role="group" aria-label="Etapa mostrada">
        {ETAPAS.map((e) => (
          <button key={e.id} type="button" aria-pressed={visivel === e.id} onClick={() => setVisivel(e.id)} data-etapa={e.id}>
            <i aria-hidden="true" />
            {e.nome} <b>{achados.filter((n) => n.etapa === e.id).length}</b>
          </button>
        ))}
      </div>
      <div className="funil">
        {ETAPAS.map((e) => {
          const daqui = achados.filter((n) => n.etapa === e.id);
          const mostrar = quantas[e.id] ?? POR_VEZ;
          const faltam = daqui.length - mostrar;
          const alvo = sobre === e.id && origem !== e.id;
          return (
            <section
              key={e.id}
              aria-label={e.nome}
              data-etapa={e.id}
              className={`coluna ${visivel === e.id ? "visivel" : ""} ${alvo ? "sobre" : ""}`}
              onDragOver={(ev) => {
                if (!levando) return;
                ev.preventDefault();
                setSobre(e.id);
              }}
              onDragLeave={(ev) => {
                if (!ev.currentTarget.contains(ev.relatedTarget as Node | null)) setSobre(null);
              }}
              onDrop={(ev) => {
                ev.preventDefault();
                soltar(e.id);
              }}
            >
              <h2>
                <i className="etapa-ponto" aria-hidden="true" />
                {e.nome} <span>{daqui.length}</span>
              </h2>
              <div className="coluna-cartoes">
                {/* Onde o cartão vai cair: a lista é pela última mexida, então ele entra no topo. */}
                {alvo && (
                  <p className="ficha-alvo" aria-hidden="true">
                    {e.id === "perdida" ? "Soltar e dizer o motivo" : `Soltar em ${e.nome}`}
                  </p>
                )}
                {daqui.slice(0, mostrar).map((n) => (
                  <Cartao
                    key={n.id}
                    n={n}
                    mostrarVendedor={mostrarVendedor}
                    levando={levando === n.id}
                    perguntarMotivo={perdendo === n.id}
                    aoPegar={() => setLevando(n.id)}
                    aoLargar={() => {
                      setLevando(null);
                      setSobre(null);
                    }}
                  />
                ))}
                {!daqui.length && !alvo && (
                  <p className="coluna-vazia">{palavras.length ? "Ninguém com essa busca" : "Ninguém nesta etapa"}</p>
                )}
                {faltam > 0 && (
                  <button
                    type="button"
                    className="mostrar-mais"
                    onClick={() => setQuantas({ ...quantas, [e.id]: mostrar + POR_VEZ })}
                  >
                    Mostrar mais {Math.min(faltam, POR_VEZ)}
                    <small>
                      {mostrar} de {daqui.length}
                    </small>
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

/** O selo do cartão: o próximo passo, o fim da negociação ou a vez do cliente. */
function seloDo(n: NegociacaoResumida): { texto: string; tom: string; dica?: string } {
  if (n.etapa === "venda") return { texto: "Venda fechada", tom: "sucesso" };
  if (n.etapa === "perdida") return { texto: n.motivo_perda ?? "Perdida", tom: "perigo", dica: "Motivo da perda" };
  if (n.passo) return { texto: n.passo.acao, tom: n.passo.ordem <= 2 ? "urgente" : "acao", dica: n.passo.porque };
  return { texto: "Vez do cliente", tom: "neutro", dica: "A proposta foi enviada e o cliente ainda vai responder" };
}

/**
 * Todos os cartões têm a mesma altura: cada linha tem um número fixo de linhas de texto,
 * e o que passa ganha reticências com o texto inteiro na dica e na negociação.
 */
function Cartao({
  n,
  mostrarVendedor,
  levando,
  perguntarMotivo,
  aoPegar,
  aoLargar,
}: {
  n: NegociacaoResumida;
  mostrarVendedor: boolean;
  levando: boolean;
  perguntarMotivo: boolean;
  aoPegar: () => void;
  aoLargar: () => void;
}) {
  const router = useRouter();
  const selo = seloDo(n);
  const endereco = `/negociacoes/${n.id}`;
  const linha = [nomeDaMarca(n.marca), n.placa].filter(Boolean).join(" · ");
  const veiculo = [n.ano_modelo, n.modelo].filter(Boolean).join(" · ");
  return (
    <article
      className={`ficha-funil ${levando ? "levando" : ""}`}
      draggable
      onDragStart={(ev) => {
        ev.dataTransfer.effectAllowed = "move";
        ev.dataTransfer.setData("text/plain", n.id);
        aoPegar();
      }}
      onDragEnd={aoLargar}
    >
      <div className="ficha-topo">
        <LogoDaMontadora marca={n.marca} tamanho={28} />
        <p title={linha}>{linha}</p>
        <div className="ficha-menu">
          <MenuSuspenso
            rotulo={`Ações da negociação de ${n.cliente_nome}`}
            somenteIcone
            lado="direita"
            itens={[
              { rotulo: "Abrir a negociação", icone: "seta-direita", aoEscolher: () => router.push(endereco) },
              { rotulo: "Cotar", icone: "dinheiro", aoEscolher: () => router.push(`${endereco}/cotar`) },
              { rotulo: "Editar cliente e veículo", icone: "documento", aoEscolher: () => router.push(`${endereco}/editar`) },
            ]}
          />
        </div>
      </div>
      <h3>
        {/* O link cobre o cartão inteiro: clicar em qualquer lugar abre a negociação. */}
        <Link href={endereco} draggable={false} title={n.cliente_nome}>
          {n.cliente_nome}
        </Link>
      </h3>
      <p className="ficha-veiculo" title={veiculo}>
        {veiculo}
      </p>
      <p className="ficha-valor">
        {n.mensalidade !== null ? (
          <>
            <b className="numeros">{reais(n.mensalidade)}</b> por mês
          </>
        ) : (
          <span className="suave">Mensalidade a definir</span>
        )}
      </p>
      <div className="ficha-rodape">
        <span className={`selo-funil ${selo.tom}`} title={selo.dica}>
          {selo.texto}
        </span>
        {mostrarVendedor && n.vendedor && (
          <span className="ficha-vendedor" title={`Responsável: ${n.vendedor}`}>
            <i aria-hidden="true">{iniciais(n.vendedor)}</i>
            <span className="so-leitor">Responsável: </span>
            <span className="ficha-vendedor-nome">{n.vendedor.split(" ")[0]}</span>
          </span>
        )}
      </div>
      <MudarEtapa
        key={perguntarMotivo ? "perdendo" : "normal"}
        id={n.id}
        etapa={n.etapa}
        nome={n.cliente_nome}
        perguntarMotivo={perguntarMotivo}
      />
    </article>
  );
}
