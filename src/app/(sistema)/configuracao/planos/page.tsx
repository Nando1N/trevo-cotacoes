import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { CamposDoPlano } from "@/componentes/campos-do-plano";
import { Formulario } from "@/componentes/formulario";
import { TopoDoCartao } from "@/componentes/topo-do-cartao";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone, type NomeDoIcone } from "@/ds/icone";
import { TIPOS } from "@/formato";
import "@/estilos/telas/configuracao.css";
import { salvarPlano } from "../acoes";

export const metadata = { title: "Planos" };
const AQUI = "/configuracao/planos";

export default async function Planos({ searchParams }: { searchParams: Promise<{ novo?: string }> }) {
  const { novo } = await searchParams;
  const banco = await bancoDoUsuario();
  const [{ data: planos }, { data: regionais }] = await Promise.all([
    banco.from("planos").select("*, plano_regionais(regional_id, plano_servicos(servico_id))").order("ordem"),
    banco.from("regionais").select("id, nome").order("nome"),
  ]);
  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Planos" }]} />
      <CabecalhoDaPagina
        titulo="Planos"
        descricao="O que cada plano inclui pode mudar de uma regional para outra. O preço fica nas Tabelas de preços."
        acoes={
          <Link className="botao" href={`${AQUI}?novo`}>
            <Icone nome="mais" tamanho={18} />
            Novo plano
          </Link>
        }
      />
      {novo !== undefined && (
        <section className="cartao">
          <TopoDoCartao icone="mais" titulo="Novo plano" apoio="Depois de criar, você escolhe os serviços de cada regional." />
          <Formulario acao={salvarPlano.bind(null, null)} botao="Criar e escolher os serviços" cancelar={AQUI} classe="no-detalhe">
            <CamposDoPlano ordem={Math.max(0, ...(planos ?? []).map((p) => p.ordem)) + 10} />
          </Formulario>
        </section>
      )}
      <ul className="grade-de-cartoes">
        {planos?.map((p) => {
          const atende = p.plano_regionais.map((r) => r.regional_id);
          const nomes = regionais?.filter((r) => atende.includes(r.id)).map((r) => r.nome);
          const servicos = new Set(p.plano_regionais.flatMap((r) => r.plano_servicos.map((s) => s.servico_id))).size;
          return (
            <li key={p.id}>
              <Link className="cartao cartao-link" href={`${AQUI}/${p.id}`}>
                <TopoDoCartao icone={p.tipo_veiculo as NomeDoIcone} titulo={p.nome} apoio={TIPOS[p.tipo_veiculo]} nivel={2}>
                  <Icone nome="seta-direita" tamanho={18} />
                </TopoDoCartao>
                <dl className="resumo-do-cartao">
                  <div>
                    <dt>Regionais</dt>
                    <dd className={atende.length ? undefined : "falta"}>
                      {!atende.length ? "Nenhuma ainda" : atende.length === regionais?.length ? "Todas" : nomes?.join(", ")}
                    </dd>
                  </div>
                  <div>
                    <dt>Serviços</dt>
                    <dd>{servicos ? `${servicos} ${servicos === 1 ? "serviço" : "serviços"}` : "Nenhum ainda"}</dd>
                  </div>
                </dl>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
