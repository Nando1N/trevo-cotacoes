import { redirect } from "next/navigation";
import { perfilAtual } from "@/banco/sessao";
import { Campo, Formulario } from "@/componentes/formulario";
import { Marca, Simbolo } from "@/componentes/marca";
import { entrar } from "./acoes";

export const metadata = { title: "Entrar" };

export default async function Entrar() {
  if (await perfilAtual()) redirect("/");
  return (
    <main className="entrada">
      <section className="entrada-placa">
        <div className="placa">
          <Marca tamanho={52} />
          <p>Do cliente à proposta, com o preço certo.</p>
        </div>
        <Simbolo tamanho={640} />
      </section>
      <section className="entrada-formulario">
        <h1>Entrar</h1>
        <Formulario acao={entrar} botao="Entrar">
          <Campo rotulo="E-mail">
            <input name="email" type="email" inputMode="email" autoCapitalize="none" spellCheck={false} autoComplete="username" required autoFocus />
          </Campo>
          <Campo rotulo="Senha">
            <input name="senha" type="password" autoComplete="current-password" required />
          </Campo>
        </Formulario>
        <p className="suave">Esqueceu a senha? O administrador da sua base cria uma nova.</p>
      </section>
    </main>
  );
}
