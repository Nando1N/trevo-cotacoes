import Link from "next/link";
import { notFound } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirPerfil } from "@/banco/sessao";
import { Cotador } from "@/componentes/cotador";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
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
      <Trilha
        passos={[
          { rotulo: "Funil", href: "/negociacoes" },
          { rotulo: n.cliente_nome, href: `/negociacoes/${id}` },
          { rotulo: "Planos" },
        ]}
      />
      <CabecalhoDaPagina
        titulo={`${n.marca} ${n.modelo}`}
        descricao={[n.ano_modelo, `FIPE ${reais(n.valor_fipe_centavos)}`, n.uf && `circula em ${ESTADOS[n.uf]}`].filter(Boolean).join(" · ")}
        acoes={
          <Link className="botao claro" href={`/negociacoes/${id}/editar`}>
            <Icone nome="editar" tamanho={18} />
            Corrigir veículo
          </Link>
        }
      />
      <Cotador id={id} iniciais={escolhas} primeira={await verPrevia(id, escolhas)} />
    </>
  );
}
