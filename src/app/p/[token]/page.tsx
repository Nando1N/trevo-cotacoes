import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { bancoPublico } from "@/banco/servidor";
import { AbrirAoImprimir, AoAbrir, SalvarPdf } from "@/componentes/acoes-da-proposta";
import { Icone, iconeDoVeiculo, type NomeDoIcone } from "@/componentes/icones";
import { Marca, Simbolo } from "@/componentes/marca";
import type { Retrato } from "@/cotacao/retrato";
import {
  celular,
  dia,
  diasEntre,
  ESTADOS,
  iniciais,
  linkDoWhatsapp,
  numeroDaCotacao,
  percentual,
  reais,
  TIPOS,
} from "@/formato";
import { hojeNoBrasil } from "@/motor/datas";
import type { PlanoCotado } from "@/motor/tipos";
import "./proposta.css";

type Proposta = { numero: number; criada_em: string; valida_ate: string; retrato: Retrato };

/** Quantos serviços aparecem de cara em cada plano. O resto abre num clique. */
const DE_CARA = 6;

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
  const hoje = hojeNoBrasil();
  const vencida = p.valida_ate < hoje;
  const faltam = diasEntre(hoje, p.valida_ate);
  const escolhido = r.planos.find((x) => x.selecionado);
  const planos = escolhido ? [escolhido, ...r.planos.filter((x) => x !== escolhido)] : r.planos;
  // A adesão pode ser combinada plano a plano. Se variar, cada plano mostra a sua.
  const adesaoVaria = new Set(r.planos.map((x) => x.adesao_final_centavos)).size > 1;
  // O que só um plano tem é o que faz a diferença na escolha.
  const vezes = new Map<string, number>();
  r.planos.forEach((x) => x.servicos.forEach((s) => vezes.set(s, (vezes.get(s) ?? 0) + 1)));
  const exclusivo = (s: string) => r.planos.length > 1 && vezes.get(s) === 1;
  const numero = numeroDaCotacao(p.numero);
  const primeiroNome = cliente.nome.split(" ")[0];
  const conversa = linkDoWhatsapp(
    vendedor.whatsapp,
    vencida
      ? `Oi, ${vendedor.nome}. Minha proposta ${numero} venceu. Pode atualizar os valores?`
      : `Oi, ${vendedor.nome}. Estou com a proposta ${numero}${escolhido ? ` do plano ${escolhido.nome}` : ""} e quero continuar.`,
  );
  const textoDoBotao = vencida ? "Pedir valores novos" : "Continuar no WhatsApp";
  const prazo = vencida
    ? `Venceu em ${dia(p.valida_ate)}`
    : faltam === 0
      ? "Vale até hoje"
      : `Vale por mais ${faltam} ${faltam === 1 ? "dia" : "dias"}`;

  return (
    <div className="proposta">
      <AoAbrir token={token} />
      <AbrirAoImprimir />
      <main className="folha">
        <header className="folha-topo">
          <Marca tamanho={46} />
          <dl>
            <div>
              <dt>Proposta</dt>
              <dd>Nº {numero}</dd>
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
            <Icone nome="alerta" />
            <span>
              Esta proposta venceu em {dia(p.valida_ate)}. Os valores abaixo são os daquele dia. Fale com{" "}
              {vendedor.nome} para receber uma nova.
            </span>
          </p>
        )}

        <section className="folha-parte abertura">
          <div className="abertura-texto">
            <p className={`selo-prazo ${vencida ? "vencido" : ""}`}>
              <Icone nome="relogio" tamanho={18} />
              {prazo}
            </p>
            <h1>
              {primeiroNome}, esta é a proteção para o seu {veiculo.modelo}
            </h1>
            <p className="abertura-apoio">
              Preparada por {vendedor.nome} em {dia(p.retrato.data)}. Os valores não mudam até {dia(p.valida_ate)}.
            </p>
          </div>
          <div className="cartao-veiculo">
            <span className="cartao-veiculo-icone">
              <Icone nome={iconeDoVeiculo(veiculo.tipo)} tamanho={30} />
            </span>
            <div className="cartao-veiculo-nome">
              <small>{TIPOS[veiculo.tipo] ?? "Veículo"}</small>
              <b>
                {veiculo.marca} {veiculo.modelo}
              </b>
            </div>
            <dl className="ficha">
              <Dado icone="pessoa" rotulo="Cliente" valor={cliente.nome} />
              {veiculo.ano_modelo && <Dado icone="calendario" rotulo="Ano" valor={String(veiculo.ano_modelo)} />}
              <Dado icone="dinheiro" rotulo="Valor FIPE" valor={reais(veiculo.valor_fipe_centavos)} />
              <Dado icone="local" rotulo="Circula em" valor={veiculo.uf ? ESTADOS[veiculo.uf] : r.regional.nome} />
              {veiculo.placa && <Dado icone="documento" rotulo="Placa" valor={veiculo.placa} />}
            </dl>
          </div>
        </section>

        <section className="folha-parte" aria-labelledby="titulo-planos">
          <div className="parte-titulo">
            <h2 id="titulo-planos">{planos.length === 1 ? "O seu plano" : "Os planos para o seu veículo"}</h2>
            {planos.length > 1 && (
              <p>
                {escolhido ? `${escolhido.nome} é o que ${vendedor.nome.split(" ")[0]} indicou. ` : ""}
                <Icone nome="estrela" tamanho={16} className="icone-exclusivo" /> marca o que só aquele plano tem.
              </p>
            )}
          </div>
          <div className={`ofertas ${planos.length === 1 ? "uma" : ""}`}>
            {planos.map((x) => (
              <Oferta
                key={x.id}
                plano={x}
                unico={planos.length === 1}
                mostrarAdesao={adesaoVaria}
                exclusivo={exclusivo}
              />
            ))}
          </div>
        </section>

        <section className="folha-parte" aria-labelledby="titulo-custos">
          <div className="parte-titulo">
            <h2 id="titulo-custos">O que você paga além da mensalidade</h2>
          </div>
          <dl className="custos">
            <Custo
              icone="calendario"
              rotulo="Adesão"
              valor={
                adesaoVaria && !escolhido
                  ? r.planos.map((x) => `${x.nome}: ${reais(x.adesao_final_centavos)}`).join(", ")
                  : reais(escolhido?.adesao_final_centavos ?? planos[0].adesao_final_centavos)
              }
              explica="Uma vez só, na entrada."
            />
            <Custo
              icone="escudo"
              rotulo="Participação em evento"
              valor={reais(r.participacao.valor_centavos)}
              explica={`Só se você acionar a proteção, como em batida ou roubo.${r.participacao.bps !== null ? ` Equivale a ${percentual(r.participacao.bps)} da FIPE.` : ""}`}
            />
            <Custo
              icone="radar"
              rotulo="Rastreador"
              valor={r.cobra_rastreador ? "Obrigatório" : "Não é exigido"}
              explica={
                r.cobra_rastreador
                  ? "Combine a instalação com quem atende você."
                  : "Para este valor de veículo, a proteção vale sem ele."
              }
            />
          </dl>
        </section>

        <footer className="folha-parte contato">
          <span className="avatar" aria-hidden="true">
            {iniciais(vendedor.nome)}
          </span>
          <div>
            <small>Quem atende você</small>
            <h2>{vendedor.nome}</h2>
            <p className="numeros">{celular(vendedor.whatsapp)}</p>
          </div>
          <div className="acoes nao-imprime">
            <a className="botao" href={conversa} target="_blank" rel="noopener">
              <Icone nome="conversa" />
              {textoDoBotao}
            </a>
            <SalvarPdf />
          </div>
        </footer>
        <p className="folha-rodape">
          <Simbolo tamanho={16} />
          <span>
            Proposta {numero}, emitida em {dia(p.retrato.data)}
            {!vencida && ` e válida até ${dia(p.valida_ate)}`}. Os valores acima não mudam nesse período.
          </span>
        </p>
      </main>

      {/* No celular, o próximo passo fica sempre à mão, sem rolar até o fim. */}
      <aside className="barra-contato nao-imprime" aria-label="Falar com quem atende">
        <div>
          <small>{escolhido ? `Plano ${escolhido.nome}` : `Proposta ${numero}`}</small>
          <b>
            {escolhido ? (
              <>
                {reais(escolhido.mensalidade_final_centavos)}
                <small>/mês</small>
              </>
            ) : (
              prazo
            )}
          </b>
        </div>
        <a className="botao" href={conversa} target="_blank" rel="noopener">
          <Icone nome="conversa" />
          {vencida ? "Pedir valores" : "Continuar"}
        </a>
      </aside>
    </div>
  );
}

function Dado({ icone, rotulo, valor }: { icone: NomeDoIcone; rotulo: string; valor: string }) {
  return (
    <div>
      <dt>
        <Icone nome={icone} tamanho={16} />
        {rotulo}
      </dt>
      <dd>{valor}</dd>
    </div>
  );
}

function Custo({ icone, rotulo, valor, explica }: { icone: NomeDoIcone; rotulo: string; valor: string; explica: string }) {
  return (
    <div>
      <dt>
        <span className="custo-icone">
          <Icone nome={icone} />
        </span>
        {rotulo}
      </dt>
      <dd>{valor}</dd>
      <dd className="explica">{explica}</dd>
    </div>
  );
}

function Oferta({
  plano: p,
  unico,
  mostrarAdesao,
  exclusivo,
}: {
  plano: PlanoCotado;
  unico: boolean;
  mostrarAdesao: boolean;
  exclusivo: (servico: string) => boolean;
}) {
  const marcados = p.adicionais.filter((a) => a.marcado);
  // Primeiro o que faz diferença: os adicionais marcados e o que só este plano tem.
  const servicos = [...p.servicos].sort((a, b) => Number(exclusivo(b)) - Number(exclusivo(a)));
  const itens = [
    ...marcados.map((a) => ({ chave: a.id, texto: a.nome, nota: "adicional", destaque: true })),
    ...servicos.map((s) => ({ chave: s, texto: s, nota: exclusivo(s) ? `só no ${p.nome}` : "", destaque: exclusivo(s) })),
  ];
  const deCara = unico ? itens : itens.slice(0, DE_CARA);
  const resto = unico ? [] : itens.slice(DE_CARA);
  const lista = (xs: typeof itens) =>
    xs.map((x) => (
      <li key={x.chave} className={x.destaque ? "exclusivo" : ""}>
        <Icone nome={x.destaque ? "estrela" : "check"} tamanho={16} />
        <span>
          {x.texto}
          {x.nota && <small> {x.nota}</small>}
        </span>
      </li>
    ));

  return (
    <article className={`oferta ${p.selecionado ? "escolhida" : ""}`}>
      {p.selecionado && !unico && (
        <p className="oferta-faixa">
          <Icone nome="check" tamanho={16} />
          Plano escolhido
        </p>
      )}
      <header>
        <h3>{p.nome}</h3>
        {p.descricao && <p className="oferta-descricao">{p.descricao}</p>}
      </header>
      <p className="preco">
        {reais(p.mensalidade_final_centavos)}
        <small>/mês</small>
      </p>
      {p.desconto_centavos > 0 && (
        <p className="oferta-desconto">
          {p.cupom_pct}% de desconto: {reais(p.desconto_centavos)} a menos por mês
        </p>
      )}
      {mostrarAdesao && <p className="oferta-adesao">Adesão de {reais(p.adesao_final_centavos)}</p>}
      <h4>{itens.length === 1 ? "1 serviço incluído" : `${itens.length} serviços incluídos`}</h4>
      <ul className="servicos">{lista(deCara)}</ul>
      {resto.length > 0 && (
        <details className="servicos-mais">
          <summary>
            <span className="fechado">Ver os outros {resto.length} serviços</span>
            <span className="aberto">Mostrar menos</span>
          </summary>
          <ul className="servicos">{lista(resto)}</ul>
        </details>
      )}
    </article>
  );
}
