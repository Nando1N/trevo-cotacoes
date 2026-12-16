"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent as TeclaReact, type PointerEvent as Ponteiro } from "react";
import { sair } from "@/app/entrar/acoes";
import { ABRIR_ATALHOS } from "./atalhos";
import { EscolherTema } from "./escolher-tema";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import { Marca, Simbolo } from "./marca";
import { MENU_LARGURA, type ModoDoMenu, type Tema } from "./tema";

type Item = [href: string, rotulo: string, icone: NomeDoIcone];

/** Operação em cima (o dia a dia do vendedor), administração embaixo, separada por título e linha. */
const GRUPOS: { titulo?: string; admin?: boolean; itens: Item[] }[] = [
  { itens: [["/", "Início", "inicio"]] },
  {
    titulo: "Negociações",
    itens: [
      ["/negociacoes", "Funil", "funil"],
      ["/negociacoes/nova", "Nova negociação", "mais"],
    ],
  },
  { titulo: "Cotações", itens: [["/cotacoes", "Histórico e propostas", "documento"]] },
  {
    titulo: "Configuração",
    admin: true,
    itens: [
      ["/configuracao/regionais", "Regionais", "local"],
      ["/configuracao/bases", "Bases", "predio"],
      ["/configuracao/servicos", "Serviços", "escudo"],
      ["/configuracao/adicionais", "Adicionais", "estrela"],
      ["/configuracao/planos", "Planos", "camadas"],
      ["/configuracao/tabelas", "Tabelas de preços", "tabela"],
      ["/configuracao/usuarios", "Usuários", "grupo"],
      ["/configuracao/conferencia", "Conferência", "check"],
      ["/configuracao/design-system", "Design System", "documento"],
    ],
  },
];

const UM_ANO = 31536000;
const guardar = (nome: string, valor: string) => {
  document.cookie = `${nome}=${valor}; path=/; max-age=${UM_ANO}; samesite=lax`;
};
const sistema = () => document.querySelector<HTMLElement>(".sistema");
const iniciais = (nome: string) => {
  const p = nome.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
};

export function Menu({
  nome,
  papel,
  base,
  tema,
  largura: larguraInicial,
  modo: modoInicial,
}: {
  nome: string;
  papel: string;
  base: string;
  tema: Tema;
  largura: number;
  modo: ModoDoMenu;
}) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState(modoInicial);
  const [largura, setLargura] = useState(larguraInicial);
  const botao = useRef<HTMLButtonElement>(null);
  const corpo = useRef<HTMLDivElement>(null);
  const atual = GRUPOS.flatMap((g) => g.itens.map(([href]) => href))
    .filter((href) => caminho === href || (href !== "/" && caminho.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  // Trocar de página fecha a gaveta do celular (ajuste durante a renderização, sem efeito).
  const [caminhoVisto, setCaminhoVisto] = useState(caminho);
  if (caminho !== caminhoVisto) {
    setCaminhoVisto(caminho);
    setAberto(false);
  }

  function trocarModo(novo: ModoDoMenu) {
    setModo(novo);
    sistema()?.setAttribute("data-menu", novo);
    guardar("menu-modo", novo);
  }

  function mudarLargura(px: number, salvar = true) {
    const nova = Math.min(MENU_LARGURA.maxima, Math.max(MENU_LARGURA.minima, Math.round(px)));
    setLargura(nova);
    sistema()?.style.setProperty("--menu-largura", `${nova}px`);
    if (salvar) guardar("menu-largura", String(nova));
  }

  // Arrastar a borda: segue o ponteiro e só grava ao soltar. Duplo clique volta à largura padrão.
  function arrastar(e: Ponteiro<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    const alca = e.currentTarget;
    alca.setPointerCapture(e.pointerId);
    document.documentElement.dataset.arrastando = "menu";
    let ultima = largura;
    const mover = (m: PointerEvent) => {
      ultima = m.clientX;
      mudarLargura(ultima, false);
    };
    const soltar = () => {
      alca.removeEventListener("pointermove", mover);
      delete document.documentElement.dataset.arrastando;
      mudarLargura(ultima);
    };
    alca.addEventListener("pointermove", mover);
    alca.addEventListener("pointerup", soltar, { once: true });
    alca.addEventListener("pointercancel", soltar, { once: true });
  }

  // Pelo teclado, a alça é um separador: setas mudam 16 px, Home e End vão aos limites.
  function teclaNaAlca(e: TeclaReact<HTMLDivElement>) {
    const passo = e.shiftKey ? 48 : 16;
    const mapa: Record<string, number> = {
      ArrowLeft: largura - passo,
      ArrowRight: largura + passo,
      Home: MENU_LARGURA.minima,
      End: MENU_LARGURA.maxima,
    };
    if (e.key in mapa) {
      e.preventDefault();
      mudarLargura(mapa[e.key]);
    }
    if (e.key === "Enter") trocarModo("compacto");
  }

  // Gaveta aberta no celular: o foco entra nela, Esc fecha e devolve o foco ao botão.
  useEffect(() => {
    if (!aberto) return;
    corpo.current?.querySelector<HTMLElement>("a, button")?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAberto(false);
      botao.current?.focus();
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [aberto]);

  // Atalho "[": recolhe ou abre o menu, fora dos campos de texto.
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      if (e.key !== "[" || e.ctrlKey || e.metaKey || e.altKey || alvo.closest("input, textarea, select, [contenteditable]")) return;
      const novo = sistema()?.getAttribute("data-menu") === "compacto" ? "aberto" : "compacto";
      setModo(novo);
      sistema()?.setAttribute("data-menu", novo);
      guardar("menu-modo", novo);
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);

  const compacto = modo === "compacto";
  return (
    <header className={`menu ${aberto ? "aberto" : ""}`}>
      <div className="menu-topo">
        <Link href="/" onClick={() => setAberto(false)} className="menu-marca">
          <Marca tamanho={30} />
          <Simbolo tamanho={30} />
          <span className="so-leitor">, ir para o início</span>
        </Link>
        <button
          ref={botao}
          type="button"
          className="menu-botao"
          aria-expanded={aberto}
          aria-controls="menu"
          onClick={() => setAberto(!aberto)}
        >
          <Icone nome={aberto ? "fechar" : "menu"} tamanho={18} />
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>
      <div className="menu-fundo" aria-hidden="true" onClick={() => setAberto(false)} />
      <div id="menu" className="menu-corpo" ref={corpo}>
        <nav aria-label="Principal">
          {GRUPOS.filter((g) => !g.admin || papel === "administrador").map((g) => (
            <div key={g.titulo ?? "inicio"} data-grupo={g.admin ? "admin" : "operacao"}>
              {g.titulo && <h2>{g.titulo}</h2>}
              {g.itens.map(([href, rotulo, icone]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={href === atual ? "page" : undefined}
                  data-dica={rotulo}
                  onClick={() => setAberto(false)}
                >
                  <Icone nome={icone} tamanho={18} />
                  <span className="menu-rotulo">{rotulo}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="menu-pessoa">
          <div className="menu-quem" title={compacto ? nome : undefined}>
            <span className="avatar-menu" aria-hidden="true">
              {iniciais(nome)}
            </span>
            <span className="menu-rotulo">
              <b>{nome}</b>
              <small>
                {papel === "administrador" ? "Administrador" : "Vendedor"}, {base}
              </small>
            </span>
          </div>
          <div className="menu-tema">
            <EscolherTema inicial={tema} />
            <span className="menu-rodape">
              <button
                type="button"
                className="so-no-computador"
                aria-label="Atalhos do teclado"
                title="Atalhos do teclado ( ? )"
                onClick={() => window.dispatchEvent(new Event(ABRIR_ATALHOS))}
              >
                <Icone nome="teclado" tamanho={18} />
              </button>
              <form action={sair}>
                <button aria-label="Sair" title="Sair">
                  <Icone nome="sair" tamanho={18} />
                </button>
              </form>
            </span>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="menu-recolher"
        aria-pressed={compacto}
        aria-label={compacto ? "Abrir o menu" : "Recolher o menu"}
        title={compacto ? "Abrir o menu ( [ )" : "Recolher o menu ( [ )"}
        onClick={() => trocarModo(compacto ? "aberto" : "compacto")}
      >
        <Icone nome="seta-direita" tamanho={14} />
      </button>
      {!compacto && (
        <div
          className="menu-alca"
          role="separator"
          aria-orientation="vertical"
          aria-label="Largura do menu"
          aria-valuemin={MENU_LARGURA.minima}
          aria-valuemax={MENU_LARGURA.maxima}
          aria-valuenow={largura}
          tabIndex={0}
          title="Arraste para mudar a largura. Duplo clique volta ao padrão."
          onPointerDown={arrastar}
          onDoubleClick={() => mudarLargura(MENU_LARGURA.padrao)}
          onKeyDown={teclaNaAlca}
        />
      )}
    </header>
  );
}
