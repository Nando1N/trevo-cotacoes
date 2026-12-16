import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { Marcar } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Formulario } from "@/componentes/formulario";
import { ItemDaLista, ListaEDetalhe, TopoDoDetalhe } from "@/componentes/lista-e-detalhe";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import { ESTADOS } from "@/formato";
import { salvarRegional } from "../acoes";

export const metadata = { title: "Regionais" };
const AQUI = "/configuracao/regionais";

export default async function Regionais({ searchParams }: { searchParams: Promise<{ id?: string; nova?: string }> }) {
  const { id, nova } = await searchParams;
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("regionais").select("id, nome, regional_ufs(uf)").order("nome");
  const regionais = data ?? [];
  const dona = new Map(regionais.flatMap((r) => r.regional_ufs.map((u) => [u.uf, r] as const)));
  const semRegional = Object.keys(ESTADOS).filter((uf) => !dona.has(uf));
  const opcoes = (atual?: string) =>
    Object.entries(ESTADOS).map(([uf, nome]) => {
      const de = dona.get(uf);
      return { id: uf, nome: `${nome} (${uf})`, detalhe: de && de.id !== atual ? `hoje em ${de.nome}` : undefined };
    });
  const criando = nova !== undefined || regionais.length === 0;
  const escolhida = criando ? undefined : (regionais.find((r) => r.id === id) ?? regionais[0]);
  const ufsDe = (r: (typeof regionais)[number]) => r.regional_ufs.map((u) => u.uf).sort();

  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: AQUI }, { rotulo: "Regionais" }]} />
      <CabecalhoDaPagina
        titulo="Regionais"
        descricao="O estado onde o veículo circula define a regional, e a regional define a tabela de preços."
        acoes={
          <Link className="botao" href={`${AQUI}?nova`}>
            <Icone nome="mais" tamanho={18} />
            Nova regional
          </Link>
        }
      />
      {semRegional.length > 0 && (
        <p className="recado alerta">
          Sem regional, e por isso sem cotação: {semRegional.map((uf) => ESTADOS[uf]).join(", ")}.
        </p>
      )}
      <ListaEDetalhe
        rotulo="Regionais"
        escolheu={!!id || criando}
        voltar={{ href: AQUI, rotulo: "Todas as regionais" }}
        itens={regionais.map((r) => {
          const ufs = ufsDe(r);
          return (
            <ItemDaLista
              key={r.id}
              href={`${AQUI}?id=${r.id}`}
              atual={r.id === escolhida?.id}
              icone="local"
              titulo={r.nome}
              selo={`${ufs.length} ${ufs.length === 1 ? "estado" : "estados"}`}
              resumo={ufs.join(", ") || "Nenhum estado"}
            />
          );
        })}
      >
        {escolhida ? (
          <section className="cartao" key={escolhida.id}>
            <TopoDoDetalhe
              icone="local"
              titulo={escolhida.nome}
              descricao="Edite o nome e marque os estados que fazem parte dela. Cada estado fica em uma só: ao marcar, ele sai da outra."
            />
            <Formulario acao={salvarRegional.bind(null, escolhida.id)} botao="Salvar alterações" cancelar="desfazer" classe="no-detalhe">
              <Campo rotulo="Nome da regional" obrigatorio>
                <input name="nome" required defaultValue={escolhida.nome} />
              </Campo>
              <Marcar
                nome="ufs"
                rotulo="Estados da regional"
                descricao="Marque os estados que pertencem a esta regional."
                opcoes={opcoes(escolhida.id)}
                marcadas={ufsDe(escolhida)}
                emGrade
              />
            </Formulario>
            <Excluir tipo="regionais" id={escolhida.id} nome={escolhida.nome} rotulo="Excluir regional" />
          </section>
        ) : (
          <section className="cartao" key={`nova-${regionais.length}`}>
            <TopoDoDetalhe icone="local" titulo="Nova regional" descricao="Dê um nome e marque os estados que fazem parte dela." />
            <Formulario acao={salvarRegional.bind(null, null)} botao="Criar regional" cancelar={AQUI} classe="no-detalhe">
              <Campo rotulo="Nome da regional" obrigatorio>
                <input name="nome" required />
              </Campo>
              <Marcar nome="ufs" rotulo="Estados da regional" descricao="Marque os estados que pertencem a esta regional." opcoes={opcoes()} emGrade />
            </Formulario>
          </section>
        )}
      </ListaEDetalhe>
    </>
  );
}
