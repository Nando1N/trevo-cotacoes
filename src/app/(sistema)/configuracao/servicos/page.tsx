import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import type { Tables } from "@/banco/tipos";
import { Excluir } from "@/componentes/excluir";
import { Campo, Formulario } from "@/componentes/formulario";
import { enderecoCom, Explicacao, FiltrosDaLista, ItemDaLista, ListaEDetalhe, TopoDoDetalhe } from "@/componentes/lista-e-detalhe";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import { palavrasDa, semAcento } from "@/formato";
import { salvarServico } from "../acoes";

export const metadata = { title: "Serviços" };
const AQUI = "/configuracao/servicos";
const TIPOS = [
  { valor: "", rotulo: "Todos" },
  { valor: "beneficio", rotulo: "Benefícios" },
  { valor: "assistencia", rotulo: "Assistências" },
];

const Campos = ({ servico: s }: { servico?: Tables<"servicos"> }) => (
  <div className="grade-campos nome-e-tipo">
    <Campo rotulo="Nome" obrigatorio dica="É assim que o cliente lê na proposta.">
      <input name="nome" required defaultValue={s?.nome} />
    </Campo>
    <Campo rotulo="Tipo" obrigatorio>
      <select name="tipo" defaultValue={s?.tipo ?? "beneficio"}>
        <option value="beneficio">Benefício</option>
        <option value="assistencia">Assistência</option>
      </select>
    </Campo>
    <Campo rotulo="Observação interna (opcional)" classe="largo" dica="Só a equipe vê. O cliente não lê isto.">
      <input name="descricao" defaultValue={s?.descricao ?? ""} />
    </Campo>
  </div>
);

const Sobre = () => (
  <Explicacao titulo="Sobre os serviços">
    Quem recebe cada serviço se escolhe em Planos. Um serviço que não está em nenhum plano não aparece na proposta.
  </Explicacao>
);

export default async function Servicos({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; novo?: string; busca?: string; tipo?: string }>;
}) {
  const { id, novo, busca = "", tipo = "" } = await searchParams;
  const banco = await bancoDoUsuario();
  const { data } = await banco.from("servicos").select("*, plano_servicos(plano_id)").order("nome");
  const todos = data ?? [];
  const palavras = palavrasDa(busca);
  const servicos = todos.filter((s) => (!tipo || s.tipo === tipo) && palavras.every((p) => semAcento(s.nome).includes(p)));
  const criando = novo !== undefined || todos.length === 0;
  const escolhido = criando ? undefined : (todos.find((s) => s.id === id) ?? servicos[0]);

  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Serviços" }]} />
      <CabecalhoDaPagina
        titulo="Serviços"
        descricao="O que a proteção cobre e oferece. Quem recebe cada serviço se escolhe em Planos."
        acoes={
          <Link className="botao" href={`${AQUI}?novo`}>
            <Icone nome="mais" tamanho={18} />
            Novo serviço
          </Link>
        }
      />
      <ListaEDetalhe
        rotulo="Serviços"
        escolheu={!!id || criando}
        voltar={{ href: enderecoCom(AQUI, { busca, tipo }), rotulo: "Todos os serviços" }}
        topoDaLista={
          <FiltrosDaLista
            aqui={AQUI}
            rotuloDaBusca="Buscar serviço"
            busca={busca}
            filtro={{ nome: "tipo", atual: tipo, rotulo: "Filtrar por tipo", opcoes: TIPOS }}
          />
        }
        itens={
          servicos.length ? (
            servicos.map(({ plano_servicos, ...s }) => (
              <ItemDaLista
                key={s.id}
                href={enderecoCom(AQUI, { busca, tipo }, { id: s.id })}
                atual={s.id === escolhido?.id}
                icone={s.tipo === "assistencia" ? "relogio" : "escudo"}
                titulo={s.nome}
                resumo={
                  plano_servicos.length
                    ? `${s.tipo === "assistencia" ? "Assistência" : "Benefício"}, em ${plano_servicos.length} ${plano_servicos.length === 1 ? "plano" : "planos"}`
                    : "Em nenhum plano"
                }
              />
            ))
          ) : (
            <li className="lista-vazia suave">Nenhum serviço encontrado.</li>
          )
        }
      >
        {escolhido ? (
          <section className="cartao" key={escolhido.id}>
            <TopoDoDetalhe
              icone={escolhido.tipo === "assistencia" ? "relogio" : "escudo"}
              titulo={escolhido.nome}
              descricao="Edite o nome que o cliente lê e o tipo do serviço."
            />
            {!escolhido.plano_servicos.length && (
              <p className="recado alerta">Este serviço não está em nenhum plano. Escolha quem recebe em Planos.</p>
            )}
            <Formulario acao={salvarServico.bind(null, escolhido.id)} botao="Salvar alterações" cancelar="desfazer" classe="no-detalhe">
              <Campos servico={escolhido} />
              <Sobre />
            </Formulario>
            <Excluir tipo="servicos" id={escolhido.id} nome={escolhido.nome} rotulo="Excluir serviço" />
          </section>
        ) : (
          <section className="cartao" key={`novo-${todos.length}`}>
            <TopoDoDetalhe icone="escudo" titulo="Novo serviço" descricao="Dê o nome que o cliente vai ler na proposta e escolha o tipo." />
            <Formulario acao={salvarServico.bind(null, null)} botao="Criar serviço" cancelar={AQUI} classe="no-detalhe">
              <Campos />
              <Sobre />
            </Formulario>
          </section>
        )}
      </ListaEDetalhe>
    </>
  );
}
