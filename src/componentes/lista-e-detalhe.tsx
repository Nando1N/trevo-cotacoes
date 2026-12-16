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
  titulo,
  selo,
  resumo,
}: {
  href: string;
  atual: boolean;
  icone: NomeDoIcone;
  titulo: string;
  selo?: ReactNode;
  resumo?: ReactNode;
}) {
  return (
    <li>
      <Link className="item-da-lista" href={href} aria-current={atual ? "page" : undefined} scroll={false}>
        <span className="icone-do-item">
          <Icone nome={icone} tamanho={20} />
        </span>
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
