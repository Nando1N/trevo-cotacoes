import Link from "next/link";
import { notFound } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { Cotador } from "@/componentes/cotador";
import type { Escolhas } from "@/cotacao/retrato";
import { ESTADOS, reais } from "@/formato";
import { hojeNoBrasil } from "@/motor/datas";
import { verPrevia } from "../../acoes";

export const metadata = { title: "Cotar" };

export default async function Cotar({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await exigirPerfil();
  const banco = await bancoDoUsuario();
  const { data: n } = await banco.from("negociacoes").select("*").eq("id", id).maybeSingle();
  if (!n) notFound();
  const escolhas: Escolhas = { data: hojeNoBrasil(), plano: null, adicionais: {}, adesoes: {}, cupom_pct: null };
  return (
    <>
      <div className="cabecalho">
        <div>
          <Link className="voltar" href={`/negociacoes/${id}`}>
            Negociação de {n.cliente_nome}
          </Link>
          <h1>
            {n.marca} {n.modelo}
          </h1>
          <p>
            {[n.ano_modelo, `FIPE ${reais(n.valor_fipe_centavos)}`, n.uf && `circula em ${ESTADOS[n.uf]}`]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        <Link className="botao claro pequeno" href={`/negociacoes/${id}/editar`}>
          Corrigir veículo
        </Link>
      </div>
      <Cotador id={id} iniciais={escolhas} primeira={await verPrevia(id, escolhas)} />
    </>
  );
}
