"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Marca } from "@/componentes/marca";
import { TEMAS, type Tema } from "@/componentes/tema";
import { BotaoIcone } from "./acoes";
import { Avatar, Selo } from "./dados";
import { Icone, type NomeDoIcone } from "./icone";

/* ---------- página ---------- */

/** Largura máxima e margem lateral da página. `estreita` para formulário e texto corrido. */
export function Container({ estreita, children }: { estreita?: boolean; children: ReactNode }) {
  return (
    <div className="ds-container" data-largura={estreita ? "estreita" : undefined}>
      {children}
    </div>
  );
}

export type PassoDaTrilha = { rotulo: string; href?: string };

/** Trilha (breadcrumb): onde a pessoa está. O último passo é a página atual. */
export function Trilha({ passos }: { passos: PassoDaTrilha[] }) {
  return (
    <nav className="ds-trilha" aria-label="Trilha">
      <ol>
        {passos.map((p, i) =>
          i === passos.length - 1 || !p.href ? (
            <li key={p.rotulo} aria-current={i === passos.length - 1 ? "page" : undefined}>
              {p.rotulo}
            </li>
          ) : (
            <li key={p.rotulo}>
              <Link href={p.href}>{p.rotulo}</Link>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}

/** Cabeçalho da página: título (o único h1), frase de apoio e a ação principal à direita. */
export function CabecalhoDaPagina({
  titulo,
  descricao,
  sobrelinha,
  acoes,
}: {
  titulo: string;
  descricao?: ReactNode;
  sobrelinha?: ReactNode;
  acoes?: ReactNode;
}) {
  return (
    <header className="ds-cabecalho-pagina">
      <div>
        {sobrelinha && <div>{sobrelinha}</div>}
        <h1 className="ds-h1">{titulo}</h1>
        {descricao && <p>{descricao}</p>}
      </div>
      {acoes && <div className="ds-acoes">{acoes}</div>}
    </header>
  );
}

/** Topo da área de conteúdo: trilha à esquerda, ações rápidas à direita. Fica preso ao rolar. */
export function Topo({ trilha, children }: { trilha?: PassoDaTrilha[]; children?: ReactNode }) {
  return (
    <div className="ds-topo">
      {trilha ? <Trilha passos={trilha} /> : <span />}
      {children && <div className="ds-acoes">{children}</div>}
    </div>
  );
}

/* ---------- navegação ---------- */

export type ItemDaBarra = { href: string; rotulo: string; icone: NomeDoIcone; contador?: number };
export type GrupoDaBarra = { titulo: string; itens: ItemDaBarra[] };

/** Item atual: o href mais longo que é o caminho ou o começo dele. */
function itemAtual(grupos: GrupoDaBarra[], caminho: string) {
  return grupos
    .flatMap((g) => g.itens.map((i) => i.href))
    .filter((h) => caminho === h || (h !== "/" && caminho.startsWith(`${h}/`)))
    .sort((a, b) => b.length - a.length)[0];
}

export function ItemDeNavegacao({ item, atual }: { item: ItemDaBarra; atual: boolean }) {
  return (
    <Link href={item.href} className="ds-item-nav" aria-current={atual ? "page" : undefined}>
      <Icone nome={item.icone} tamanho={20} />
      <span>{item.rotulo}</span>
      {item.contador !== undefined && item.contador > 0 && <Selo tom="primario">{item.contador}</Selo>}
    </Link>
  );
}

/**
 * Barra lateral. Os grupos vêm na ordem: operação primeiro, administração depois.
 * No pé: quem está usando, o tema e o que mais for passado em `rodape` (sair, atalhos).
 */
export function BarraLateral({
  grupos,
  pessoa,
  tema,
  rodape,
  id,
}: {
  grupos: GrupoDaBarra[];
  pessoa: { nome: string; detalhe: string };
  tema: Tema;
  rodape?: ReactNode;
  id?: string;
}) {
  const atual = itemAtual(grupos, usePathname());
  return (
    <aside className="ds-barra" id={id}>
      <Link href="/" className="ds-barra-marca">
        <Marca tamanho={30} />
        <span className="so-leitor">, ir para o início</span>
      </Link>
      <nav aria-label="Principal">
        {grupos.map((g) => (
          <div className="ds-barra-grupo" key={g.titulo}>
            <h2 className="ds-sobrelinha">{g.titulo}</h2>
            {g.itens.map((i) => (
              <ItemDeNavegacao key={i.href} item={i} atual={i.href === atual} />
            ))}
          </div>
        ))}
      </nav>
      <div className="ds-barra-pe">
        <div className="ds-pessoa">
          <Avatar nome={pessoa.nome} />
          <span>
            <b>{pessoa.nome}</b>
            <small>{pessoa.detalhe}</small>
          </span>
        </div>
        <SeletorDeTema inicial={tema} />
        {rodape}
      </div>
    </aside>
  );
}

/**
 * Moldura do app: barra lateral fixa a partir de 1024 px; abaixo disso, topo com a marca e
 * um botão que abre a barra como gaveta (Esc fecha, o foco vai e volta, o fundo fica inerte).
 * `previa` prende a gaveta dentro da moldura, para a página de demonstração.
 */
export function MolduraDoApp({
  barra,
  children,
  previa,
}: {
  barra: (id: string) => ReactNode;
  children: ReactNode;
  previa?: boolean;
}) {
  const [aberta, setAberta] = useState(false);
  const botao = useRef<HTMLButtonElement>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const caminho = usePathname();
  const idDaBarra = previa ? "ds-barra-previa" : "ds-barra";

  // Trocar de página fecha a gaveta (ajuste durante a renderização, sem efeito).
  const [caminhoVisto, setCaminhoVisto] = useState(caminho);
  if (caminho !== caminhoVisto) {
    setCaminhoVisto(caminho);
    setAberta(false);
  }

  useEffect(() => {
    if (!aberta) return;
    raiz.current?.querySelector<HTMLElement>(".ds-barra a, .ds-barra button")?.focus();
    const tecla = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberta(false);
      botao.current?.focus();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [aberta]);

  return (
    <div ref={raiz} className="ds-app" data-gaveta={aberta ? "aberta" : undefined} data-moldura={previa ? "previa" : undefined}>
      <div className="ds-app-topo">
        <Link href="/" aria-label="Trevo Proteção Veicular, ir para o início">
          <Marca tamanho={26} />
        </Link>
        <BotaoIcone
          ref={botao}
          icone={aberta ? "fechar" : "menu"}
          rotulo={aberta ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberta}
          aria-controls={idDaBarra}
          onClick={() => setAberta(!aberta)}
        />
      </div>
      <div className="ds-app-grade">
        {barra(idDaBarra)}
        <div className="ds-app-conteudo" inert={aberta || undefined}>
          {children}
        </div>
      </div>
      <div className="ds-app-gaveta-fundo" onClick={() => setAberta(false)} />
    </div>
  );
}

/* ---------- tema ---------- */

const OPCOES_DE_TEMA: Record<Tema, [string, NomeDoIcone]> = {
  claro: ["Claro", "sol"],
  escuro: ["Escuro", "lua"],
  sistema: ["Automático", "automatico"],
};

/**
 * Claro, escuro ou automático (segue o aparelho). Grava o mesmo cookie "tema" que o layout lê
 * na primeira resposta (src/app/(sistema)/layout.tsx): a tela abre na cor certa, sem piscar.
 */
/** Mesmo cookie e mesmo atributo do seletor atual (src/componentes/escolher-tema.tsx): nada novo no banco. */
function gravarTema(novo: Tema) {
  document.cookie = `tema=${novo}; path=/; max-age=31536000; samesite=lax`;
  document.querySelector("[data-tema]")?.setAttribute("data-tema", novo);
}

export function SeletorDeTema({ inicial }: { inicial: Tema }) {
  const [tema, setTema] = useState(inicial);
  function escolher(novo: Tema) {
    setTema(novo);
    gravarTema(novo);
  }
  return (
    <div className="ds-segmentos" role="group" aria-label="Tema da tela" data-largura="cheia">
      {TEMAS.map((t) => (
        <button key={t} type="button" aria-pressed={tema === t} onClick={() => escolher(t)} title={OPCOES_DE_TEMA[t][0]}>
          <Icone nome={OPCOES_DE_TEMA[t][1]} tamanho={16} />
          <span>{OPCOES_DE_TEMA[t][0]}</span>
        </button>
      ))}
    </div>
  );
}
