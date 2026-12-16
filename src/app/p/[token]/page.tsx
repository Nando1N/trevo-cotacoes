import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { bancoPublico } from "@/banco/servidor";
import { AoAbrir, SalvarPdf } from "@/componentes/acoes-da-proposta";
import { Marca, Simbolo } from "@/componentes/marca";
import type { Retrato } from "@/cotacao/retrato";
import { celular, dia, ESTADOS, linkDoWhatsapp, numeroDaCotacao, percentual, reais } from "@/formato";
import { hojeNoBrasil } from "@/motor/datas";
import type { PlanoCotado } from "@/motor/tipos";
import "./proposta.css";

type Proposta = { numero: number; criada_em: string; valida_ate: string; retrato: Retrato };

const buscar = cache(async (token: string) => {
  const { data, error } = await bancoPublico().rpc("ver_proposta", { p_token: token });
  if (error) throw new Error("A proposta não pôde ser lida.");
  return data as unknown as Proposta | null;
});

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const p = await buscar((await params).token);
  if (!p) return { title: "Proposta não encontrada" };
  const titulo = `Proposta para ${p.retrato.veiculo.marca} ${p.retrato.veiculo.modelo}`;
  const description = `Válida até ${dia(p.valida_ate)}. Planos, serviços e valores.`;
  return {
    title: titulo,
    description,
    openGraph: { title: titulo, description, siteName: "Trevo Proteção Veicular", locale: "pt_BR" },
    // O endereço é a chave da proposta: não vai junto quando o cliente clica para fora.
    referrer: "no-referrer",
  };
}

export default async function PaginaDaProposta({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const p = await buscar(token);
  if (!p || p.retrato.resultado.status !== "ok") notFound();
  const { cliente, veiculo, vendedor, resultado: r } = { ...p.retrato, resultado: p.retrato.resultado };
  const vencida = p.valida_ate < hojeNoBrasil();
  const escolhido = r.planos.find((x) => x.selecionado);
  const planos = escolhido ? [escolhido, ...r.planos.filter((x) => x !== escolhido)] : r.planos;
  // A adesão pode ser combinada plano a plano. Se variar, cada plano mostra a sua.
  const adesaoVaria = new Set(r.planos.map((x) => x.adesao_final_centavos)).size > 1;
  const numero = numeroDaCotacao(p.numero);
  const primeiroNome = cliente.nome.split(" ")[0];
  const conversa = linkDoWhatsapp(
    vendedor.whatsapp,
    vencida
      ? `Oi, ${vendedor.nome}. Minha proposta ${numero} venceu. Pode atualizar os valores?`
      : `Oi, ${vendedor.nome}. Estou com a proposta ${numero}${escolhido ? ` do plano ${escolhido.nome}` : ""} e quero continuar.`,
  );

  return (
    <div className="proposta">
      <AoAbrir token={token} />
      <main className="folha">
        <header className="folha-topo">
          <Marca tamanho={46} />
          <dl>
            <div>
              <dt>Proposta</dt>
              <dd>{numero}</dd>
            </div>
            <div>
              <dt>{vencida ? "Venceu em" : "Válida até"}</dt>
              <dd>{dia(p.valida_ate)}</dd>
            </div>
          </dl>
          <span className="folha-simbolo">
            <Simbolo tamanho={300} />
          </span>
        </header>

        {vencida && (
          <p className="vencida" role="status">
            Esta proposta venceu em {dia(p.valida_ate)}. Os valores abaixo são os daquele dia. Fale com {vendedor.nome}{" "}
            para receber uma nova.
          </p>
        )}

        <section className="folha-parte abertura">
          <h1>{primeiroNome}, esta é a proteção para o seu {veiculo.modelo}</h1>
          <dl className="ficha">
            <div>
              <dt>Cliente</dt>
              <dd>{cliente.nome}</dd>
            </div>
            <div>
              <dt>Veículo</dt>
              <dd>
                {veiculo.marca} {veiculo.modelo}
                {veiculo.ano_modelo && `, ${veiculo.ano_modelo}`}
              </dd>
            </div>
            {veiculo.placa && (
              <div>
                <dt>Placa</dt>
                <dd>{veiculo.placa}</dd>
              </div>
            )}
            <div>
              <dt>Valor FIPE</dt>
              <dd>{reais(veiculo.valor_fipe_centavos)}</dd>
            </div>
            <div>
              <dt>Circula em</dt>
              <dd>{veiculo.uf ? ESTADOS[veiculo.uf] : r.regional.nome}</dd>
            </div>
          </dl>
        </section>

        <section className={`folha-parte ofertas ${planos.length === 1 ? "uma" : ""}`} aria-label="Planos">
          {planos.map((x) => (
            <Oferta key={x.id} plano={x} unico={planos.length === 1} mostrarAdesao={adesaoVaria} />
          ))}
        </section>

        <section className="folha-parte">
          <h2>O que você paga além da mensalidade</h2>
          <dl className="custos">
            <div>
              <dt>Adesão</dt>
              <dd>
                {adesaoVaria && !escolhido
                  ? r.planos.map((x) => `${x.nome}: ${reais(x.adesao_final_centavos)}`).join(", ")
                  : reais(escolhido?.adesao_final_centavos ?? planos[0].adesao_final_centavos)}
              </dd>
              <dd className="explica">Uma vez só, na entrada.</dd>
            </div>
            <div>
              <dt>Participação em evento</dt>
              <dd>{reais(r.participacao.valor_centavos)}</dd>
              <dd className="explica">
                Só se você acionar a proteção, como em batida ou roubo.
                {r.participacao.bps !== null && ` Equivale a ${percentual(r.participacao.bps)} da FIPE.`}
              </dd>
            </div>
            <div>
              <dt>Rastreador</dt>
              <dd>{r.cobra_rastreador ? "Obrigatório" : "Não é exigido"}</dd>
              <dd className="explica">
                {r.cobra_rastreador
                  ? "Combine a instalação com quem atende você."
                  : "Para este valor de veículo, a proteção vale sem ele."}
              </dd>
            </div>
          </dl>
        </section>

        <footer className="folha-parte contato">
          <div>
            <small>Quem atende você</small>
            <h2>{vendedor.nome}</h2>
            <p className="numeros">{celular(vendedor.whatsapp)}</p>
          </div>
          <div className="acoes nao-imprime">
            <a className="botao" href={conversa} target="_blank">
              {vencida ? "Pedir valores novos" : "Continuar no WhatsApp"}
            </a>
            <SalvarPdf />
          </div>
        </footer>
        <p className="folha-rodape">
          Proposta {numero}, emitida em {dia(p.retrato.data)}
          {!vencida && ` e válida até ${dia(p.valida_ate)}`}. Os valores acima não mudam nesse período.
        </p>
      </main>
    </div>
  );
}

function Oferta({ plano: p, unico, mostrarAdesao }: { plano: PlanoCotado; unico: boolean; mostrarAdesao: boolean }) {
  const marcados = p.adicionais.filter((a) => a.marcado);
  return (
    <article className={`oferta ${p.selecionado ? "escolhida" : ""}`}>
      <header>
        <h2>{p.nome}</h2>
        {p.selecionado && !unico && <span className="etiqueta alerta">Escolhido</span>}
      </header>
      {p.descricao && <p className="oferta-descricao">{p.descricao}</p>}
      <p className="preco">
        {reais(p.mensalidade_final_centavos)}
        <small>/mês</small>
      </p>
      {p.desconto_centavos > 0 && (
        <p className="oferta-desconto">
          Já com {p.cupom_pct}% de desconto: {reais(p.desconto_centavos)} a menos por mês.
        </p>
      )}
      {mostrarAdesao && <p>Adesão de {reais(p.adesao_final_centavos)}</p>}
      <h3>{p.servicos.length + marcados.length} serviços incluídos</h3>
      <ul className="servicos">
        {marcados.map((a) => (
          <li key={a.id}>
            <b>{a.nome}</b> (adicional)
          </li>
        ))}
        {p.servicos.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </article>
  );
}
