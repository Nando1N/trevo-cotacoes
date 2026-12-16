import Link from "next/link";
import type { ReactNode } from "react";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import "@/estilos/telas/lista-e-detalhe.css";

/**
 * Cadastro em duas colunas: a lista à esquerda e o item escolhido à direita.
 * A escolha mora no endereço (?id=), então funciona sem JavaScript e o voltar do navegador volta.
 * No celular aparece uma coisa de cada vez: a lista, ou o item escolhido com o caminho de volta.
 */
export function ListaEDetalhe({
  rotulo,
  escolheu,
  voltar,
  topoDaLista,
  itens,
  children,
}: {
  /** Nome da lista para o leitor de tela: "Regionais". */
  rotulo: string;
  /** A pessoa escolheu um item pelo endereço. No celular, só então o detalhe aparece. */
  escolheu: boolean;
  /** Endereço da lista, para o "voltar" do celular. */
  voltar: { href: string; rotulo: string };
  topoDaLista?: ReactNode;
  itens: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="lista-e-detalhe" data-escolheu={escolheu || undefined}>
      <div className="cartao lista-lateral">
        {topoDaLista}
        <nav aria-label={rotulo}>
          <ul>{itens}</ul>
        </nav>
      </div>
      <div className="detalhe">
        <Link className="voltar so-no-celular" href={voltar.href}>
          <Icone nome="seta-direita" tamanho={16} className="virar" />
          {voltar.rotulo}
        </Link>
        {children}
      </div>
    </div>
  );
}

export function ItemDaLista({
  href,
  atual,
  icone,
  iniciais,
  titulo,
  selo,
  resumo,
}: {
  href: string;
  atual: boolean;
  icone?: NomeDoIcone;
  /** No lugar do ícone, as iniciais de uma pessoa. */
  iniciais?: string;
  titulo: string;
  selo?: ReactNode;
  resumo?: ReactNode;
}) {
  return (
    <li>
      <Link className="item-da-lista" href={href} aria-current={atual ? "page" : undefined} scroll={false}>
        <span className="icone-do-item">{iniciais ?? (icone && <Icone nome={icone} tamanho={20} />)}</span>
        <span className="texto-do-item">
          <span>
            <b>{titulo}</b>
            {selo && <span className="ds-selo">{selo}</span>}
          </span>
          {resumo && <small>{resumo}</small>}
        </span>
        <Icone nome="seta-direita" tamanho={18} />
      </Link>
    </li>
  );
}

/** Topo do item escolhido: ícone, nome e o que se faz aqui. */
export function TopoDoDetalhe({ icone, titulo, descricao }: { icone: NomeDoIcone; titulo: string; descricao: string }) {
  return (
    <header className="topo-do-detalhe">
      <span className="icone-do-item grande">
        <Icone nome={icone} tamanho={24} />
      </span>
      <div>
        <h2>{titulo}</h2>
        <p>{descricao}</p>
      </div>
    </header>
  );
}

/** Busca e filtro no topo da lista. Os dois moram no endereço e continuam ao escolher um item. */
export function FiltrosDaLista({
  aqui,
  rotuloDaBusca,
  busca,
  filtro,
}: {
  aqui: string;
  rotuloDaBusca: string;
  busca: string;
  filtro?: { nome: string; atual: string; rotulo: string; opcoes: { valor: string; rotulo: string }[] };
}) {
  return (
    <div className="filtros-da-lista">
      <form role="search" className="com-icone" action={aqui}>
        <Icone nome="busca" tamanho={18} />
        <input name="busca" type="search" aria-label={rotuloDaBusca} placeholder={rotuloDaBusca} defaultValue={busca} />
        {filtro?.atual && <input type="hidden" name={filtro.nome} value={filtro.atual} />}
      </form>
      {filtro && (
        <nav className="filtro-publico" aria-label={filtro.rotulo}>
          {filtro.opcoes.map((o) => (
            <Link
              key={o.rotulo}
              href={`${aqui}?${new URLSearchParams({ ...(busca && { busca }), ...(o.valor && { [filtro.nome]: o.valor }) })}`}
              aria-current={filtro.atual === o.valor ? "page" : undefined}
            >
              {o.rotulo}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}

/** Caixa de explicação no fim do cadastro: o que este cadastro muda no resto do sistema. */
export function Explicacao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <aside className="sobre">
      <Icone nome="info" tamanho={20} />
      <div>
        <b>{titulo}</b>
        <p>{children}</p>
      </div>
    </aside>
  );
}

/** Endereço da lista com a busca e o filtro atuais, mais o que vier em extra. */
export const enderecoCom = (aqui: string, atuais: Record<string, string>, extra: Record<string, string> = {}) =>
  `${aqui}?${new URLSearchParams({ ...Object.fromEntries(Object.entries(atuais).filter(([, v]) => v)), ...extra })}`;
