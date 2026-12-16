"use client";

import { type ReactNode, useId, useMemo, useRef, useState } from "react";
import { filtrarOpcoes, trechosQueBatem } from "@/formato";

export type Opcao = { valor: string; rotulo: string };

/** Quantas opções aparecem de uma vez. A lista de modelos de uma marca passa de 200. */
const MAXIMO = 60;

/**
 * Digita e escolhe: a lista filtra a cada letra, sem acento nem maiúscula, e funciona no teclado
 * (setas, Enter, Esc) e no leitor de tela (padrão combobox da WAI-ARIA).
 * Com `livre`, o texto digitado vale mesmo fora da lista (marca e modelo à mão, quando a FIPE não responde).
 * Sem `livre`, só vale uma opção da lista, e o que vai no formulário é o `valor` dela (a sigla do estado).
 */
export function CampoDeBusca({
  nome,
  rotulo,
  opcoes,
  valor,
  aoMudar,
  livre = false,
  required = false,
  placeholder,
}: {
  nome: string;
  rotulo: string;
  opcoes: Opcao[];
  valor: string;
  aoMudar: (valor: string) => void;
  livre?: boolean;
  required?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  const escolhida = livre ? undefined : opcoes.find((o) => o.valor === valor);
  const [texto, setTexto] = useState<string | null>(null);
  const [aberta, setAberta] = useState(false);
  const [ativa, setAtiva] = useState(0);
  const lista = useRef<HTMLUListElement>(null);

  // Enquanto não digita, o campo mostra a escolha atual (que pode mudar por fora, como na busca FIPE).
  const mostrado = texto ?? (livre ? valor : (escolhida?.rotulo ?? ""));
  const filtradas = useMemo(() => filtrarOpcoes(opcoes, texto ?? "").slice(0, MAXIMO), [opcoes, texto]);

  function escolher(o: Opcao) {
    setTexto(null);
    setAberta(false);
    aoMudar(livre ? o.rotulo : o.valor);
  }

  function digitar(novo: string) {
    setTexto(novo);
    setAberta(true);
    setAtiva(0);
    if (livre) aoMudar(novo);
  }

  /** Ao sair do campo: no livre o texto fica. No fechado vale a opção exata, ou a única que bate; senão volta ao que era. */
  function sair() {
    setAberta(false);
    if (texto === null || livre) return setTexto(null);
    const achadas = filtrarOpcoes(opcoes, texto);
    const igual = (o: Opcao) => {
      const t = trechosQueBatem(o.rotulo, texto);
      return o.valor.toLowerCase() === texto.trim().toLowerCase() || (t.length === 1 && t[0][0] === 0 && t[0][1] === o.rotulo.length);
    };
    const exata = achadas.find(igual) ?? (achadas.length === 1 ? achadas[0] : undefined);
    if (exata) aoMudar(exata.valor);
    else if (!texto.trim()) aoMudar("");
    setTexto(null);
  }

  function mover(passo: number) {
    if (!aberta) return setAberta(true);
    const proxima = Math.max(0, Math.min(filtradas.length - 1, ativa + passo));
    setAtiva(proxima);
    lista.current?.children[proxima]?.scrollIntoView({ block: "nearest" });
  }

  const aberto = aberta && (filtradas.length > 0 || !!texto?.trim());
  const total = texto ? filtrarOpcoes(opcoes, texto).length : opcoes.length;
  return (
    <span className="busca">
      <input
        role="combobox"
        aria-label={rotulo}
        aria-expanded={aberto}
        aria-controls={`${id}-lista`}
        aria-autocomplete="list"
        aria-activedescendant={aberto ? `${id}-${ativa}` : undefined}
        name={livre ? nome : undefined}
        required={required}
        autoComplete="off"
        spellCheck={false}
        placeholder={placeholder}
        value={mostrado}
        onChange={(e) => digitar(e.target.value)}
        onFocus={(e) => {
          e.currentTarget.select();
          setAberta(true);
        }}
        onClick={() => setAberta(true)}
        onBlur={sair}
        onKeyDown={(e) => {
          const acoes: Record<string, (() => void) | false> = {
            ArrowDown: () => mover(1),
            ArrowUp: () => mover(-1),
            Escape: aberta && (() => (setAberta(false), setTexto(null))),
            Enter: aberto && filtradas.length > 0 && (() => escolher(filtradas[ativa])),
          };
          const acao = acoes[e.key];
          if (!acao) return;
          e.preventDefault();
          acao();
        }}
      />
      {!livre && <input type="hidden" name={nome} value={valor} />}
      <div className="busca-lista" hidden={!aberto}>
      <ul ref={lista} id={`${id}-lista`} role="listbox" aria-label={rotulo}>
        {aberto &&
          filtradas.map((o, i) => (
            <li
              key={o.valor + o.rotulo}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === ativa}
              // mousedown, e não click: o click viria depois do blur, com a lista já fechada.
              onMouseDown={(e) => {
                e.preventDefault();
                escolher(o);
              }}
              onMouseEnter={() => setAtiva(i)}
            >
              <Realce texto={o.rotulo} busca={texto ?? ""} />
            </li>
          ))}
        {aberto && filtradas.length === 0 && (
          <li className="busca-vazia" role="presentation">
            {livre ? `Nada na lista com "${texto}". Pode seguir com o que digitou.` : `Nada com "${texto}".`}
          </li>
        )}
      </ul>
      {aberto && filtradas.length > 0 && (
        <small className="busca-conta" aria-live="polite">
          {total > MAXIMO ? `${MAXIMO} de ${total}: digite mais para achar` : total === 1 ? "1 opção" : `${total} opções`}
        </small>
      )}
      </div>
    </span>
  );
}

/** Põe em negrito os pedaços do texto que batem com a busca. */
function Realce({ texto, busca }: { texto: string; busca: string }) {
  const partes: ReactNode[] = [];
  let depois = 0;
  for (const [inicio, fim] of trechosQueBatem(texto, busca)) {
    partes.push(texto.slice(depois, inicio), <b key={inicio}>{texto.slice(inicio, fim)}</b>);
    depois = fim;
  }
  partes.push(texto.slice(depois));
  return <>{partes}</>;
}
