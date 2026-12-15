import { exigirPerfil } from "@/banco/sessao";
import { Menu } from "@/componentes/menu";

export default async function Sistema({ children }: { children: React.ReactNode }) {
  const perfil = await exigirPerfil();
  return (
    <div className="sistema">
      <a className="pular" href="#conteudo">
        Ir para o conteúdo
      </a>
      <Menu nome={perfil.nome} papel={perfil.papel} base={perfil.bases.nome} />
      <main id="conteudo">{children}</main>
    </div>
  );
}
