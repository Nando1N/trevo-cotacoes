"use client";

import {
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { Botao, BotaoIcone } from "./acoes";
import { Icone, type NomeDoIcone } from "./icone";

/* ---------- Janela (modal) ---------- */

/**
 * Janela: <dialog> nativo com showModal(). O navegador prende o foco dentro dela, fecha com Esc
 * e devolve o foco a quem abriu. Clique fora também fecha.
 */
export function Janela({
  aberta,
  aoFechar,
  titulo,
  descricao,
  children,
  rodape,
  larga,
}: {
  aberta: boolean;
  aoFechar: () => void;
  titulo: string;
  descricao?: string;
  children?: ReactNode;
  rodape?: ReactNode;
  larga?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);

  return (
    <dialog
      ref={ref}
      className="ds-janela"
      data-largura={larga ? "larga" : undefined}
      aria-labelledby={`${id}-titulo`}
      aria-describedby={descricao ? `${id}-descricao` : undefined}
      onClose={aoFechar}
      onClick={(e) => e.target === ref.current && aoFechar()}
    >
      <header>
        <div>
          <h2 className="ds-h3" id={`${id}-titulo`}>
            {titulo}
          </h2>
          {descricao && <p id={`${id}-descricao`}>{descricao}</p>}
        </div>
        <BotaoIcone icone="fechar" rotulo="Fechar" tamanho="sm" onClick={aoFechar} />
      </header>
      {children && <div className="ds-janela-corpo">{children}</div>}
      {rodape && <footer>{rodape}</footer>}
    </dialog>
  );
}

/** Diálogo de confirmação: pergunta, consequência e dois botões. O foco começa em "Cancelar". */
export function Confirmacao({
  aberta,
  titulo,
  descricao,
  confirmar,
  perigo,
  aoConfirmar,
  aoFechar,
}: {
  aberta: boolean;
  titulo: string;
  descricao: string;
  confirmar: string;
  perigo?: boolean;
  aoConfirmar: () => void;
  aoFechar: () => void;
}) {
  return (
    <Janela
      aberta={aberta}
      aoFechar={aoFechar}
      titulo={titulo}
      descricao={descricao}
      rodape={
        <>
          <Botao variante="secundario" onClick={aoFechar} autoFocus>
            Cancelar
          </Botao>
          <Botao variante={perigo ? "perigo" : "primario"} onClick={aoConfirmar}>
            {confirmar}
          </Botao>
        </>
      }
    />
  );
}

/* ---------- Menu suspenso ---------- */

export type ItemDoMenu = { rotulo: string; icone?: NomeDoIcone; perigo?: boolean; aoEscolher: () => void } | "divisor";

/**
 * Menu suspenso (padrão menu button da WAI-ARIA): Enter, Espaço ou seta abrem; setas andam;
 * Home e End vão às pontas; Esc fecha e volta o foco ao botão; clique fora fecha.
 */
export function MenuSuspenso({
  rotulo,
  icone = "mais-opcoes",
  itens,
  lado = "esquerda",
  somenteIcone,
}: {
  rotulo: string;
  icone?: NomeDoIcone;
  itens: ItemDoMenu[];
  lado?: "esquerda" | "direita";
  somenteIcone?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const id = useId();

  const opcoes = () => [...(raiz.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
  const focar = (i: number) => {
    const o = opcoes();
    o[(i + o.length) % o.length]?.focus();
  };
  const fechar = useCallback((voltar = true) => {
    setAberto(false);
    if (voltar) botao.current?.focus();
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => !raiz.current?.contains(e.target as Node) && fechar(false);
    document.addEventListener("pointerdown", fora);
    return () => document.removeEventListener("pointerdown", fora);
  }, [aberto, fechar]);

  function abrir(primeiro = true) {
    setAberto(true);
    requestAnimationFrame(() => focar(primeiro ? 0 : -1));
  }

  function teclaNoMenu(e: KeyboardEvent) {
    const o = opcoes();
    const i = o.indexOf(document.activeElement as HTMLButtonElement);
    const mapa: Record<string, () => void> = {
      ArrowDown: () => focar(i + 1),
      ArrowUp: () => focar(i - 1),
      Home: () => focar(0),
      End: () => focar(-1),
      Escape: () => fechar(),
      Tab: () => setAberto(false),
    };
    if (mapa[e.key]) {
      if (e.key !== "Tab") e.preventDefault();
      mapa[e.key]();
    }
  }

  return (
    <div className="ds-suspenso" ref={raiz}>
      <button
        ref={botao}
        type="button"
        className={`ds-botao ${somenteIcone ? "ds-botao-icone" : ""}`}
        data-variante="secundario"
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={`${id}-menu`}
        aria-label={somenteIcone ? rotulo : undefined}
        title={somenteIcone ? rotulo : undefined}
        onClick={() => (aberto ? fechar() : abrir())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            abrir();
          }
          if (e.key === "ArrowUp") {
            e.preventDefault();
            abrir(false);
          }
        }}
      >
        <Icone nome={icone} tamanho={18} />
        {!somenteIcone && <span>{rotulo}</span>}
      </button>
      <div
        id={`${id}-menu`}
        className="ds-suspenso-lista"
        role="menu"
        aria-label={rotulo}
        data-lado={lado}
        hidden={!aberto}
        onKeyDown={teclaNoMenu}
      >
        {itens.map((item, i) =>
          item === "divisor" ? (
            <div key={i} className="ds-suspenso-divisor" role="separator" />
          ) : (
            <button
              key={item.rotulo}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="ds-suspenso-item"
              data-tom={item.perigo ? "perigo" : undefined}
              onClick={() => {
                fechar();
                item.aoEscolher();
              }}
            >
              {item.icone && <Icone nome={item.icone} tamanho={18} />}
              {item.rotulo}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

/* ---------- Avisos (toast) ---------- */

type Aviso = { id: number; texto: string; tom: "sucesso" | "atencao" | "perigo" };
const ContextoDeAvisos = createContext<(texto: string, tom?: Aviso["tom"]) => void>(() => {});

/**
 * Avisos que somem sozinhos em 5 s (erro fica até fechar). A região é aria-live:
 * o leitor de tela fala o aviso sem tirar o foco de onde a pessoa está.
 */
export function ProvedorDeAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const proximo = useRef(1);
  const tirar = useCallback((id: number) => setAvisos((a) => a.filter((x) => x.id !== id)), []);
  const avisar = useCallback(
    (texto: string, tom: Aviso["tom"] = "sucesso") => {
      const id = proximo.current++;
      setAvisos((a) => [...a.slice(-2), { id, texto, tom }]);
      if (tom !== "perigo") setTimeout(() => tirar(id), 5000);
    },
    [tirar],
  );
  return (
    <ContextoDeAvisos.Provider value={avisar}>
      {children}
      <div className="ds-avisos" role="status" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className="ds-aviso" data-tom={a.tom}>
            <Icone nome={a.tom === "sucesso" ? "check" : "alerta"} tamanho={20} />
            <p>{a.texto}</p>
            <BotaoIcone icone="fechar" rotulo="Fechar aviso" tamanho="sm" onClick={() => tirar(a.id)} />
          </div>
        ))}
      </div>
    </ContextoDeAvisos.Provider>
  );
}

export const useAvisar = () => useContext(ContextoDeAvisos);

/* ---------- Dica (tooltip) ---------- */

/**
 * Dica: texto curto que aparece no hover e no foco do elemento. Esc esconde (WCAG 1.4.13).
 * Só para complemento: o que é essencial fica escrito na tela.
 */
export function Dica({ texto, children }: { texto: string; children: ReactElement<{ "aria-describedby"?: string }> }) {
  const id = useId();
  const [fechada, setFechada] = useState(false);
  return (
    <span
      className="ds-dica"
      data-fechada={fechada || undefined}
      onKeyDown={(e) => e.key === "Escape" && setFechada(true)}
      onPointerEnter={() => setFechada(false)}
      onFocus={() => setFechada(false)}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span role="tooltip" id={id} className="ds-dica-balao">
        {texto}
      </span>
    </span>
  );
}
