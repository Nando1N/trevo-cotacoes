"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { sair } from "@/app/entrar/acoes";
import { Marca } from "./marca";

const GRUPOS = [
  { itens: [["/", "Início"]] },
  { titulo: "Negociações", itens: [["/negociacoes", "Funil"], ["/negociacoes/nova", "Nova negociação"]] },
  { titulo: "Cotações", itens: [["/cotacoes", "Histórico e propostas"]] },
  {
    titulo: "Configuração",
    admin: true,
    itens: [
      ["/configuracao/regionais", "Regionais"],
      ["/configuracao/bases", "Bases"],
      ["/configuracao/servicos", "Serviços"],
      ["/configuracao/adicionais", "Adicionais"],
      ["/configuracao/planos", "Planos"],
      ["/configuracao/tabelas", "Tabelas de preços"],
      ["/configuracao/usuarios", "Usuários"],
      ["/configuracao/conferencia", "Conferência"],
    ],
  },
];

export function Menu({ nome, papel, base }: { nome: string; papel: string; base: string }) {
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
              {g.itens.map(([href, rotulo]) => (
                <Link
                  key={href}
                  href={href}
                  aria-current={href === atual ? "page" : undefined}
                  onClick={() => setAberto(false)}
                >
                  {rotulo}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="menu-pessoa">
          <b>{nome}</b>
          <small>
            {papel === "administrador" ? "Administrador" : "Vendedor"}, {base}
          </small>
          <form action={sair}>
            <button>Sair</button>
          </form>
        </div>
      </div>
    </header>
  );
}
