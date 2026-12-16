import Link from "next/link";
import { notFound } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import { CamposDoPlano } from "@/componentes/campos-do-plano";
import { Composicao } from "@/componentes/composicao";
import { Excluir } from "@/componentes/excluir";
import { Formulario } from "@/componentes/formulario";
import { TopoDoCartao } from "@/componentes/topo-do-cartao";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { TIPOS } from "@/formato";
import "@/estilos/telas/configuracao.css";
import { salvarPlano } from "../../acoes";

export const metadata = { title: "Plano" };

export default async function Plano({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ regional?: string }>;
}) {
  const [{ id }, { regional }] = await Promise.all([params, searchParams]);
  const banco = await bancoDoUsuario();
  const [{ data: plano }, { data: regionais }, { data: servicos }, { data: adicionais }, da, dos, das] =
    await Promise.all([
      banco.from("planos").select("*").eq("id", id).maybeSingle(),
      banco.from("regionais").select("id, nome").order("nome"),
      banco.from("servicos").select("id, nome").order("nome"),
      banco.from("adicionais").select("id, nome, preco_centavos").order("nome"),
      banco.from("plano_regionais").select("regional_id").eq("plano_id", id),
      banco.from("plano_servicos").select("*").eq("plano_id", id).order("ordem"),
      banco.from("plano_adicionais").select("*").eq("plano_id", id).order("ordem"),
    ]);
  if (!plano) notFound();
  const composicaoDe = (r: string) => ({
    atende: !!da.data?.some((x) => x.regional_id === r),
    servicos: (dos.data ?? []).filter((s) => s.regional_id === r).map((s) => ({ id: s.servico_id, detalhe: s.detalhe })),
    adicionais: (das.data ?? [])
      .filter((a) => a.regional_id === r)
      .map((a) => ({ id: a.adicional_id, preco_centavos: a.preco_centavos })),
  });
  const atual = regionais?.find((r) => r.id === regional) ?? regionais?.[0];

  return (
    <>
      <Trilha passos={[{ rotulo: "Planos", href: "/configuracao/planos" }, { rotulo: plano.nome }]} />
      <CabecalhoDaPagina titulo={plano.nome} descricao={`Plano de ${TIPOS[plano.tipo_veiculo]?.toLowerCase()}. Escolha o que ele inclui em cada regional.`} />
      {atual && (
        <section className="cartao">
          <TopoDoCartao icone="local" titulo="O que inclui em cada regional" apoio="Serviços e adicionais podem mudar de uma regional para outra." />
          <nav className="abas" aria-label="Regional">
            {regionais?.map((r) => (
              <Link
                key={r.id}
                href={`/configuracao/planos/${id}?regional=${r.id}`}
                scroll={false}
                aria-current={r.id === atual.id ? "page" : undefined}
              >
                {r.nome}
              </Link>
            ))}
          </nav>
          <Composicao
            key={atual.id}
            plano={id}
            regional={atual}
            inicial={composicaoDe(atual.id)}
            outras={(regionais ?? [])
              .filter((r) => r.id !== atual.id)
              .map((r) => ({ nome: r.nome, composicao: composicaoDe(r.id) }))
              .filter((r) => r.composicao.atende)}
            servicos={servicos ?? []}
            adicionais={adicionais ?? []}
          />
        </section>
      )}
      <section className="cartao">
        <TopoDoCartao icone="documento" titulo="Nome e apresentação" apoio="Como o plano aparece na proposta." />
        <Formulario acao={salvarPlano.bind(null, id)} botao="Salvar alterações" cancelar="desfazer" classe="no-detalhe">
          <CamposDoPlano plano={plano} ordem={plano.ordem} />
        </Formulario>
        <Excluir tipo="planos" id={id} nome={plano.nome} rotulo="Excluir plano" />
      </section>
    </>
  );
}
