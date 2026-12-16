import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { Marcar } from "@/componentes/cadastro";
import { Excluir } from "@/componentes/excluir";
import { Campo, Formulario } from "@/componentes/formulario";
import { ItemDaLista, ListaEDetalhe, TopoDoDetalhe } from "@/componentes/lista-e-detalhe";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import { palavrasDa, semAcento } from "@/formato";
import { salvarBase } from "../acoes";

export const metadata = { title: "Bases" };
const AQUI = "/configuracao/bases";
const FILTROS = [
  { valor: "", rotulo: "Todas" },
  { valor: "interno", rotulo: "Internas" },
  { valor: "externo", rotulo: "Externas" },
];

const Publico = ({ valor = "interno" }: { valor?: string }) => (
  <Campo rotulo="Público" obrigatorio>
    <select name="publico" defaultValue={valor}>
      <option value="interno">Interno</option>
      <option value="externo">Externo</option>
    </select>
  </Campo>
);

const Sobre = () => (
  <aside className="sobre">
    <Icone nome="info" tamanho={20} />
    <div>
      <b>Sobre as bases</b>
      <p>Cada vendedor cota pela base dele. Se a base atende uma só regional, o estado do veículo é opcional na cotação.</p>
    </div>
  </aside>
);

export default async function Bases({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; nova?: string; busca?: string; publico?: string }>;
}) {
  const { id, nova, busca = "", publico = "" } = await searchParams;
  const banco = await bancoDoUsuario();
  const [{ data }, { data: regionais }] = await Promise.all([
    banco.from("bases").select("id, nome, publico, base_regionais(regional_id)").order("nome"),
    banco.from("regionais").select("id, nome").order("nome"),
  ]);
  const todas = data ?? [];
  const nomes = new Map(regionais?.map((r) => [r.id, r.nome]));
  const palavras = palavrasDa(busca);
  const bases = todas.filter(
    (b) => (!publico || b.publico === publico) && palavras.every((p) => semAcento(b.nome).includes(p)),
  );
  // Filtro e busca continuam ao escolher outra base.
  const com = (extra: Record<string, string>) =>
    `${AQUI}?${new URLSearchParams({ ...(busca && { busca }), ...(publico && { publico }), ...extra })}`;
  const criando = nova !== undefined || todas.length === 0;
  const escolhida = criando ? undefined : (todas.find((b) => b.id === id) ?? bases[0]);
  const atendeDe = (b: (typeof todas)[number]) => b.base_regionais.map((r) => r.regional_id);
  const resumo = (atende: string[]) =>
    atende.length === regionais?.length ? "Todas as regionais" : atende.map((r) => nomes.get(r)).join(", ");

  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Bases" }]} />
      <CabecalhoDaPagina
        titulo="Bases"
        descricao="Cada vendedor cota pela base dele. A base só atende as regionais marcadas aqui."
        acoes={
          <Link className="botao" href={`${AQUI}?nova`}>
            <Icone nome="mais" tamanho={18} />
            Nova base
          </Link>
        }
      />
      <ListaEDetalhe
        rotulo="Bases"
        escolheu={!!id || criando}
        voltar={{ href: com({}), rotulo: "Todas as bases" }}
        topoDaLista={
          <div className="filtros-da-lista">
            <form role="search" className="com-icone">
              <Icone nome="busca" tamanho={18} />
              <input name="busca" type="search" aria-label="Buscar base" placeholder="Buscar base" defaultValue={busca} />
              {publico && <input type="hidden" name="publico" value={publico} />}
            </form>
            <nav className="filtro-publico" aria-label="Filtrar por público">
              {FILTROS.map((f) => (
                <Link
                  key={f.rotulo}
                  href={`${AQUI}?${new URLSearchParams({ ...(busca && { busca }), ...(f.valor && { publico: f.valor }) })}`}
                  aria-current={publico === f.valor ? "page" : undefined}
                >
                  {f.rotulo}
                </Link>
              ))}
            </nav>
          </div>
        }
        itens={
          bases.length ? (
            bases.map((b) => (
              <ItemDaLista
                key={b.id}
                href={com({ id: b.id })}
                atual={b.id === escolhida?.id}
                icone="camadas"
                titulo={b.nome}
                selo={b.publico === "externo" ? "Externa" : "Interna"}
                resumo={resumo(atendeDe(b))}
              />
            ))
          ) : (
            <li className="lista-vazia suave">Nenhuma base encontrada.</li>
          )
        }
      >
        {escolhida ? (
          <section className="cartao" key={escolhida.id}>
            <TopoDoDetalhe icone="camadas" titulo={escolhida.nome} descricao="Edite a base e marque as regionais que ela atende." />
            <Formulario acao={salvarBase.bind(null, escolhida.id)} botao="Salvar alterações" cancelar="desfazer" classe="no-detalhe">
              <div className="grade-campos">
                <Campo rotulo="Nome da base" obrigatorio>
                  <input name="nome" required defaultValue={escolhida.nome} />
                </Campo>
                <Publico valor={escolhida.publico} />
              </div>
              <Marcar
                nome="regionais"
                rotulo="Regionais que atende"
                descricao="A base só cota nas regionais marcadas."
                opcoes={regionais ?? []}
                marcadas={atendeDe(escolhida)}
                emGrade
              />
              <Sobre />
            </Formulario>
            <Excluir tipo="bases" id={escolhida.id} nome={escolhida.nome} rotulo="Excluir base" />
          </section>
        ) : (
          <section className="cartao" key={`nova-${todas.length}`}>
            <TopoDoDetalhe icone="camadas" titulo="Nova base" descricao="Dê um nome, escolha o público e marque as regionais que ela atende." />
            <Formulario acao={salvarBase.bind(null, null)} botao="Criar base" cancelar={AQUI} classe="no-detalhe">
              <div className="grade-campos">
                <Campo rotulo="Nome da base" obrigatorio>
                  <input name="nome" required />
                </Campo>
                <Publico />
              </div>
              <Marcar nome="regionais" rotulo="Regionais que atende" descricao="A base só cota nas regionais marcadas." opcoes={regionais ?? []} emGrade />
              <Sobre />
            </Formulario>
          </section>
        )}
      </ListaEDetalhe>
    </>
  );
}
