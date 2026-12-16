import { cookies } from "next/headers";
import { exigirPerfil } from "@/banco/sessao";
import { Atalhos } from "@/componentes/atalhos";
import { Menu } from "@/componentes/menu";
import { lerTema } from "@/componentes/tema";

export default async function Sistema({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPerfil();
  // O tema vem do cookie já na primeira resposta: a tela abre na cor certa, sem piscar.
  const tema = lerTema((await cookies()).get("tema")?.value);
  return (
    <div className="sistema" data-tema={tema}>
      <a className="pular" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Menu nome={perfil.nome} papel={perfil.papel} base={perfil.bases.nome} tema={tema} />
      <main id="conteudo">{children}</main>
      <Atalhos />
    </div>
  );
}
