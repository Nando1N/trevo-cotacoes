import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { exigirAdministrador } from "@/banco/sessao";
import type { Tables } from "@/banco/tipos";
import { CampoComMascara } from "@/componentes/campo-com-mascara";
import { Campo, Formulario } from "@/componentes/formulario";
import { enderecoCom, FiltrosDaLista, ItemDaLista, ListaEDetalhe, TopoDoDetalhe } from "@/componentes/lista-e-detalhe";
import { CabecalhoDaPagina, Trilha } from "@/ds/estrutura";
import { Icone } from "@/ds/icone";
import { celular, iniciais, palavrasDa, semAcento } from "@/formato";
import { criarUsuario, salvarUsuario } from "../acoes";

export const metadata = { title: "Usuários" };
const AQUI = "/configuracao/usuarios";

const Campos = ({ perfil: p, bases }: { perfil?: Tables<"perfis">; bases: { id: string; nome: string }[] }) => (
  <>
    <Campo rotulo="Nome" obrigatorio>
      <input name="nome" required minLength={2} maxLength={120} autoComplete="off" autoCapitalize="words" placeholder="Nome e sobrenome" defaultValue={p?.nome} />
    </Campo>
    <Campo rotulo="WhatsApp" obrigatorio icone="telefone" dica="O cliente fala com este número pela proposta.">
      <CampoComMascara mascara="celular" name="whatsapp" required defaultValue={p && celular(p.whatsapp)} />
    </Campo>
    <Campo rotulo="Perfil" obrigatorio>
      <select name="papel" defaultValue={p?.papel ?? "vendedor"}>
        <option value="vendedor">Vendedor</option>
        <option value="administrador">Administrador</option>
      </select>
    </Campo>
    <Campo rotulo="Base" obrigatorio icone="camadas">
      <select name="base_id" required defaultValue={p?.base_id ?? ""}>
        {!p && <option value="">Escolha</option>}
        {bases.map((b) => (
          <option key={b.id} value={b.id}>
            {b.nome}
          </option>
        ))}
      </select>
    </Campo>
  </>
);

export default async function Usuarios({ searchParams }: { searchParams: Promise<{ id?: string; novo?: string; busca?: string }> }) {
  const { id, novo, busca = "" } = await searchParams;
  const eu = await exigirAdministrador();
  const banco = await bancoDoUsuario();
  const [{ data }, { data: bases }] = await Promise.all([
    banco.from("perfis").select("*, bases(nome)").order("ativo", { ascending: false }).order("nome"),
    banco.from("bases").select("id, nome").order("nome"),
  ]);
  const todos = data ?? [];
  const palavras = palavrasDa(busca);
  const perfis = todos.filter((p) => palavras.every((w) => semAcento(`${p.nome} ${p.email}`).includes(w)));
  const criando = novo !== undefined;
  const escolhido = criando ? undefined : (todos.find((p) => p.id === id) ?? perfis[0]);
  const papel = (p: (typeof todos)[number]) => (!p.ativo ? "Sem acesso" : p.papel === "administrador" ? "Administrador" : "Vendedor");

  return (
    <>
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Usuários" }]} />
      <CabecalhoDaPagina
        titulo="Usuários"
        descricao="O vendedor vê só as negociações dele. O administrador vê todas e muda a configuração."
        acoes={
          <Link className="botao" href={`${AQUI}?novo`}>
            <Icone nome="mais" tamanho={18} />
            Novo usuário
          </Link>
        }
      />
      <ListaEDetalhe
        rotulo="Usuários"
        escolheu={!!id || criando}
        voltar={{ href: enderecoCom(AQUI, { busca }), rotulo: "Todos os usuários" }}
        topoDaLista={<FiltrosDaLista aqui={AQUI} rotuloDaBusca="Buscar por nome ou e-mail" busca={busca} />}
        itens={
          perfis.length ? (
            perfis.map((p) => (
              <ItemDaLista
                key={p.id}
                href={enderecoCom(AQUI, { busca }, { id: p.id })}
                atual={p.id === escolhido?.id}
                iniciais={iniciais(p.nome)}
                titulo={`${p.nome}${p.id === eu.id ? " (você)" : ""}`}
                selo={papel(p)}
                resumo={`${p.email}, ${p.bases.nome}`}
              />
            ))
          ) : (
            <li className="lista-vazia suave">Ninguém encontrado.</li>
          )
        }
      >
        {escolhido ? (
          <section className="cartao" key={escolhido.id}>
            <TopoDoDetalhe icone="pessoa" titulo={escolhido.nome} descricao={`${escolhido.email}. Edite o perfil, a base e o acesso.`} />
            <Formulario acao={salvarUsuario.bind(null, escolhido.id)} botao="Salvar alterações" cancelar="desfazer" classe="no-detalhe">
              <div className="grade-campos">
                <Campos perfil={escolhido} bases={bases ?? []} />
                <Campo rotulo="Acesso" obrigatorio dica="Sem acesso, a pessoa sai do sistema na hora. As negociações dela continuam.">
                  <select name="ativo" defaultValue={escolhido.ativo ? "sim" : "nao"}>
                    <option value="sim">Pode entrar</option>
                    <option value="nao">Sem acesso</option>
                  </select>
                </Campo>
                <Campo rotulo="Senha nova (opcional)" dica="Pelo menos 10 caracteres. Em branco, fica a atual.">
                  <input name="senha" type="password" minLength={10} autoComplete="new-password" />
                </Campo>
              </div>
            </Formulario>
          </section>
        ) : (
          <section className="cartao" key={`novo-${todos.length}`}>
            <TopoDoDetalhe icone="pessoa" titulo="Novo usuário" descricao="A pessoa entra com este e-mail e esta senha." />
            <Formulario acao={criarUsuario} botao="Criar acesso" cancelar={AQUI} classe="no-detalhe">
              <div className="grade-campos">
                <Campos bases={bases ?? []} />
                <Campo rotulo="E-mail" obrigatorio icone="envelope">
                  <input name="email" type="email" required inputMode="email" autoCapitalize="none" spellCheck={false} maxLength={200} autoComplete="off" placeholder="nome@empresa.com" />
                </Campo>
                <Campo rotulo="Senha" obrigatorio dica="Pelo menos 10 caracteres.">
                  <input name="senha" type="password" required minLength={10} autoComplete="new-password" />
                </Campo>
              </div>
            </Formulario>
          </section>
        )}
      </ListaEDetalhe>
    </>
  );
}
