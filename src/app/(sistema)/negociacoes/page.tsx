import Link from "next/link";
import { LIMITE, listarNegociacoes } from "@/banco/negociacoes";
import { exigirPerfil } from "@/banco/sessao";
import { Icone } from "@/componentes/icones";
import { Funil } from "@/componentes/funil";

export const metadata = { title: "Funil" };

export default async function PaginaDoFunil() {
  const perfil = await exigirPerfil();
  const negociacoes = await listarNegociacoes();
  return (
    <>
      <div className="cabecalho">
        <div>
          <h1>Funil</h1>
          <p>
            {perfil.papel === "administrador" ? "As negociações de toda a equipe." : "As suas negociações."}{" "}
            <span className="so-no-computador">Arraste o cartão ou troque a etapa nele.</span>
          </p>
        </div>
        <Link className="botao" href="/negociacoes/nova" aria-keyshortcuts="N">
          <Icone nome="mais" />
          Nova negociação
        </Link>
      </div>
      <Funil negociacoes={negociacoes} mostrarVendedor={perfil.papel === "administrador"} />
      {negociacoes.length === LIMITE && (
        <p className="suave">
          Aqui estão as {LIMITE} mexidas por último. As outras aparecem na busca de <Link href="/cotacoes">cotações</Link>.
        </p>
      )}
    </>
  );
}
