import { bancoDoUsuario } from "@/banco/servidor";
import { exigirAdministrador } from "@/banco/sessao";
import type { Tables } from "@/banco/tipos";
import { Cadastro, TopoDaConfiguracao } from "@/componentes/cadastro";
import { CampoComMascara } from "@/componentes/campo-com-mascara";
import { Campo, Formulario } from "@/componentes/formulario";
import { celular } from "@/formato";
import { criarUsuario, salvarUsuario } from "../acoes";

export const metadata = { title: "Usuários" };

const Campos = ({ perfil: p, bases }: { perfil?: Tables<"perfis">; bases: { id: string; nome: string }[] }) => (
  <>
    <Campo rotulo="Nome">
      <input name="nome" required minLength={2} maxLength={120} autoComplete="off" autoCapitalize="words" placeholder="Nome e sobrenome" defaultValue={p?.nome} />
    </Campo>
    <Campo rotulo="WhatsApp" dica="O cliente fala com este número pela proposta.">
      <CampoComMascara mascara="celular" name="whatsapp" required defaultValue={p && celular(p.whatsapp)} />
    </Campo>
    <Campo rotulo="Perfil">
      <select name="papel" defaultValue={p?.papel ?? "vendedor"}>
        <option value="vendedor">Vendedor</option>
        <option value="administrador">Administrador</option>
      </select>
    </Campo>
    <Campo rotulo="Base">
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

export default async function Usuarios() {
  const eu = await exigirAdministrador();
  const banco = await bancoDoUsuario();
  const [{ data: perfis }, { data: bases }] = await Promise.all([
    banco.from("perfis").select("*, bases(nome)").order("ativo", { ascending: false }).order("nome"),
    banco.from("bases").select("id, nome").order("nome"),
  ]);
  return (
    <>
      <TopoDaConfiguracao titulo="Usuários">
        O vendedor vê só as negociações dele. O administrador vê todas e muda a configuração.
      </TopoDaConfiguracao>
      <section className="cartao cadastros">
        {perfis?.map(({ bases: base, ...p }) => (
          <Cadastro
            key={p.id}
            titulo={`${p.nome}${p.id === eu.id ? " (você)" : ""}`}
            resumo={`${p.email}, ${base.nome}`}
            etiqueta={
              <span className={`etiqueta ${!p.ativo ? "vermelha" : p.papel === "administrador" ? "verde" : "clara"}`}>
                {!p.ativo ? "Sem acesso" : p.papel === "administrador" ? "Administrador" : "Vendedor"}
              </span>
            }
          >
            <Formulario acao={salvarUsuario.bind(null, p.id)}>
              <div className="grade-campos">
                <Campos perfil={p} bases={bases ?? []} />
                <Campo rotulo="Acesso" dica="Sem acesso, a pessoa sai do sistema na hora. As negociações dela continuam.">
                  <select name="ativo" defaultValue={p.ativo ? "sim" : "nao"}>
                    <option value="sim">Pode entrar</option>
                    <option value="nao">Sem acesso</option>
                  </select>
                </Campo>
                <Campo rotulo="Senha nova (opcional)" dica="Pelo menos 10 caracteres. Em branco, fica a atual.">
                  <input name="senha" type="password" minLength={10} autoComplete="new-password" />
                </Campo>
              </div>
            </Formulario>
          </Cadastro>
        ))}
        <Cadastro key={`novo-${perfis?.length}`} novo titulo="Novo usuário">
          <Formulario acao={criarUsuario} botao="Criar acesso">
            <div className="grade-campos">
              <Campos bases={bases ?? []} />
              <Campo rotulo="E-mail">
                <input name="email" type="email" required inputMode="email" autoCapitalize="none" spellCheck={false} maxLength={200} autoComplete="off" placeholder="nome@empresa.com" />
              </Campo>
              <Campo rotulo="Senha" dica="Pelo menos 10 caracteres.">
                <input name="senha" type="password" required minLength={10} autoComplete="new-password" />
              </Campo>
            </div>
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
