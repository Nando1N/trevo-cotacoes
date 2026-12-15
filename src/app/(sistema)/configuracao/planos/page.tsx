import Link from "next/link";
import { bancoDoUsuario } from "@/banco/servidor";
import { Cadastro, TopoDaConfiguracao } from "@/componentes/cadastro";
import { CamposDoPlano } from "@/componentes/campos-do-plano";
import { Formulario } from "@/componentes/formulario";
import { TIPOS } from "@/formato";
import { salvarPlano } from "../acoes";

export const metadata = { title: "Planos" };

export default async function Planos() {
  const banco = await bancoDoUsuario();
  const [{ data: planos }, { data: regionais }] = await Promise.all([
    banco.from("planos").select("*, plano_regionais(regional_id)").order("ordem"),
    banco.from("regionais").select("id, nome").order("nome"),
  ]);
  return (
    <>
      <TopoDaConfiguracao titulo="Planos">
        O que cada plano inclui pode mudar de uma regional para outra. O preço fica nas Tabelas de preços.
      </TopoDaConfiguracao>
      <section className="cartao cadastros">
        <ul className="linhas">
          {planos?.map((p) => {
            const atende = p.plano_regionais.map((r) => r.regional_id);
            const nomes = regionais?.filter((r) => atende.includes(r.id)).map((r) => r.nome);
            return (
              <li key={p.id}>
                <span>
                  <b>{p.nome}</b>
                  <small className="suave">
                    {TIPOS[p.tipo_veiculo]},{" "}
                    {!atende.length
                      ? "em nenhuma regional ainda"
                      : atende.length === regionais?.length
                        ? "em todas as regionais"
                        : `em ${nomes?.join(", ")}`}
                  </small>
                </span>
                <Link className="botao claro pequeno" href={`/configuracao/planos/${p.id}`}>
                  Editar<span className="so-leitor"> {p.nome}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Cadastro novo titulo="Novo plano">
          <Formulario acao={salvarPlano.bind(null, null)} botao="Criar e escolher os serviços">
            <CamposDoPlano ordem={Math.max(0, ...(planos ?? []).map((p) => p.ordem)) + 10} />
          </Formulario>
        </Cadastro>
      </section>
    </>
  );
}
