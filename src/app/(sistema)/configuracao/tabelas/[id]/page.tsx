import Link from "next/link";
import { notFound } from "next/navigation";
import { bancoDoUsuario } from "@/banco/servidor";
import { Cadastro } from "@/componentes/cadastro";
import { CamposDaTabela } from "@/componentes/campos-da-tabela";
import { Excluir } from "@/componentes/excluir";
import { Faixas } from "@/componentes/faixas";
import { Campo, Formulario } from "@/componentes/formulario";
import { TopoDoCartao } from "@/componentes/topo-do-cartao";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { dia } from "@/formato";
import { hojeNoBrasil, somarDias } from "@/motor/datas";
import { duplicarTabela, salvarTabela } from "../../acoes";

export const metadata = { title: "Tabela de preços" };

export default async function Tabela({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ categoria?: string }>;
}) {
  const [{ id }, { categoria }] = await Promise.all([params, searchParams]);
  const banco = await bancoDoUsuario();
  const [{ data: tabela }, { data: faixas }, { data: categorias }, { data: planos }, { data: listas }] =
    await Promise.all([
      banco.from("tabelas").select("*, regionais(nome)").eq("id", id).maybeSingle(),
      banco
        .from("faixas")
        .select("*, faixa_mensalidades(plano_id, mensalidade_centavos)")
        .eq("tabela_id", id)
        .order("fipe_de_centavos"),
      banco.from("categorias").select("id, nome, tipo_veiculo").order("tipo_veiculo").order("nome"),
      banco.from("planos").select("id, nome, tipo_veiculo").order("ordem"),
      banco.from("listas_de_veiculos").select("id").order("id"),
    ]);
  if (!tabela) notFound();
  const { regionais: regional, ...dados } = tabela;
  const quantas = (c: string) => (faixas ?? []).filter((f) => f.categoria_id === c).length;
  // As categorias que esta tabela vende vêm primeiro.
  const abas = [...(categorias ?? [])].sort((a, b) => quantas(b.id) - quantas(a.id));
  const atual = abas.find((c) => c.id === categoria) ?? abas[0];

  return (
    <>
      <Trilha passos={[{ rotulo: "Tabelas de preços", href: "/configuracao/tabelas" }, { rotulo: tabela.nome }]} />
      <CabecalhoDaPagina
        titulo={tabela.nome}
        descricao={`${regional.nome}, desde ${dia(tabela.vigente_de)}${tabela.vigente_ate ? ` até ${dia(tabela.vigente_ate)}` : ""}.`}
      />

      <section className="cartao cadastros">
        <Cadastro titulo="Duplicar para reajuste" resumo="Copia todas as faixas para uma tabela que começa em outra data.">
          <Formulario acao={duplicarTabela.bind(null, id, tabela.regional_id)} botao="Duplicar e abrir a nova">
            <div className="grade-campos">
              <Campo rotulo="Nome da nova" classe="dobro">
                <input name="nome" required defaultValue={`Reajuste ${regional.nome}`} />
              </Campo>
              <Campo rotulo="Vale desde" dica="A partir desse dia ela substitui esta.">
                <input name="vigente_de" type="date" required defaultValue={somarDias(hojeNoBrasil(), 1)} />
              </Campo>
            </div>
          </Formulario>
        </Cadastro>
        <Cadastro titulo="Vigência e adesão padrão" resumo="Nome, datas e lista de veículos.">
          <Formulario acao={salvarTabela.bind(null, id)} avisarAoSair>
            <CamposDaTabela tabela={dados} listas={(listas ?? []).map((l) => l.id)} />
          </Formulario>
          <Excluir tipo="tabelas" id={id} nome={tabela.nome} rotulo="Excluir tabela" />
        </Cadastro>
      </section>

      {atual && (
        <section className="cartao">
          <TopoDoCartao icone="tabela" titulo="Faixas de preço" apoio="Uma aba por categoria. O número diz quantas faixas ela tem." />
          <nav className="abas" aria-label="Categoria">
            {abas.map((c) => (
              <Link
                key={c.id}
                href={`/configuracao/tabelas/${id}?categoria=${c.id}`}
                scroll={false}
                aria-current={c.id === atual.id ? "page" : undefined}
              >
                {c.nome} <b>{quantas(c.id)}</b>
              </Link>
            ))}
          </nav>
          <Faixas
            key={atual.id}
            tabela={id}
            categoria={atual}
            planos={(planos ?? []).filter((p) => p.tipo_veiculo === atual.tipo_veiculo)}
            iniciais={(faixas ?? [])
              .filter((f) => f.categoria_id === atual.id)
              .map((f) => ({
                fipe_de_centavos: f.fipe_de_centavos,
                fipe_ate_centavos: f.fipe_ate_centavos,
                adesao_centavos: f.adesao_centavos,
                participacao_centavos: f.participacao_centavos,
                participacao_bps: f.participacao_bps,
                cobra_rastreador: f.cobra_rastreador,
                mensalidades: Object.fromEntries(f.faixa_mensalidades.map((m) => [m.plano_id, m.mensalidade_centavos])),
              }))}
          />
        </section>
      )}
    </>
  );
}
