import type { CSSProperties } from "react";
import { cookies } from "next/headers";
import { exigirPerfil } from "@/banco/sessao";
import { Atalhos } from "@/componentes/atalhos";
import { Menu } from "@/componentes/menu";
import { lerLarguraDoMenu, lerModoDoMenu, lerTema } from "@/componentes/tema";

export default async function Sistema({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPerfil();
  // Tema, largura e modo do menu vêm do cookie já na primeira resposta: a tela abre certa, sem piscar.
  const biscoitos = await cookies();
  const tema = lerTema(biscoitos.get("tema")?.value);
  const largura = lerLarguraDoMenu(biscoitos.get("menu-largura")?.value);
  const modo = lerModoDoMenu(biscoitos.get("menu-modo")?.value);
  return (
    <div className="sistema" data-tema={tema} data-menu={modo} style={{ "--menu-largura": `${largura}px` } as CSSProperties}>
      <a className="pular" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Menu nome={perfil.nome} papel={perfil.papel} base={perfil.bases.nome} tema={tema} largura={largura} modo={modo} />
      <main id="conteudo">{children}</main>
      <Atalhos />
    </div>
  );
}
