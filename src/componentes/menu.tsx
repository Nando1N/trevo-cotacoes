"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { sair } from "@/app/entrar/acoes";
import { ABRIR_ATALHOS } from "./atalhos";
import { EscolherTema } from "./escolher-tema";
import { Icone, type NomeDoIcone } from "./icones";
import { Marca } from "./marca";
import type { Tema } from "./tema";

type Item = [href: string, rotulo: string, icone: NomeDoIcone];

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

export function Menu({ nome, papel, base, tema }: { nome: string; papel: string; base: string; tema: Tema }) {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const atual = GRUPOS.flatMap((g) => g.itens.map(([href]) => href))
    .filter((href) => caminho === href || (href !== "/" && caminho.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <header className={`menu ${aberto ? "aberto" : ""}`}>
      <div className="menu-topo">
        <Link href="/" onClick={() => setAberto(false)}>
          <Marca tamanho={34} />
          <span className="so-leitor">, ir para o início</span>
        </Link>
        <button
          type="button"
          className="menu-botao"
          aria-expanded={aberto}
          aria-controls="menu"
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>
      <div id="menu" className="menu-corpo">
        <nav aria-label="Principal">
          {GRUPOS.filter((g) => !g.admin || papel === "administrador").map((g) => (
            <div key={g.titulo ?? "inicio"}>
              {g.titulo && <h2>{g.titulo}</h2>}
              {g.itens.map(([href, rotulo, icone]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={href === atual ? "page" : undefined}
                  onClick={() => setAberto(false)}
                >
                  <Icone nome={icone} tamanho={18} />
                  {rotulo}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="menu-pessoa">
          <EscolherTema inicial={tema} />
          <div className="menu-quem">
            <span className="avatar-menu" aria-hidden="true">
              <Icone nome="pessoa" tamanho={18} />
            </span>
            <span>
              <b>{nome}</b>
              <small>
                {papel === "administrador" ? "Administrador" : "Vendedor"}, {base}
              </small>
            </span>
          </div>
          <div className="menu-rodape">
            <button type="button" className="so-no-computador" onClick={() => window.dispatchEvent(new Event(ABRIR_ATALHOS))}>
              <Icone nome="teclado" tamanho={16} />
              Atalhos <kbd>?</kbd>
            </button>
            <form action={sair}>
              <button>
                <Icone nome="sair" tamanho={16} />
                Sair
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}
