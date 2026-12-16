import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { bancoPublico } from "@/banco/servidor";
import { AbrirAoImprimir, AoAbrir, SalvarPdf } from "@/componentes/acoes-da-proposta";
import { Icone, iconeDoServico, type NomeDoIcone } from "@/componentes/icones";
import { Marca, MarcaCompleta, Simbolo } from "@/componentes/marca";
import { LogoDaMontadora, nomeDaMarca } from "@/componentes/montadora";
import type { Retrato } from "@/cotacao/retrato";
import { compararServicos, type Celula } from "@/cotacao/servicos";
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

const buscar = cache(async (token: string) => {
  const { data, error } = await bancoPublico().rpc("ver_proposta", { p_token: token });
  if (error) throw new Error("A proposta não pôde ser lida.");
  return data as unknown as Proposta | null;
});

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const p = await buscar((await params).token);
  if (!p) return { title: "Proposta não encontrada" };
  const titulo = `Proposta para ${nomeDaMarca(p.retrato.veiculo.marca)} ${p.retrato.veiculo.modelo}`;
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
  const varios = planos.length > 1;
  // A adesão pode ser combinada plano a plano. Se variar, cada plano mostra a sua.
  const adesaoVaria = new Set(r.planos.map((x) => x.adesao_final_centavos)).size > 1;
  const { comuns, diferentes } = compararServicos(planos);
  const numero = numeroDaCotacao(p.numero);
  const primeiroNome = cliente.nome.split(" ")[0];
  const marca = nomeDaMarca(veiculo.marca);
  const circula = veiculo.uf ? ESTADOS[veiculo.uf] : r.regional.nome;
  const conversa = linkDoWhatsapp(
    vendedor.whatsapp,
    vencida
      ? `Oi, ${vendedor.nome}. Minha proposta ${numero} venceu. Pode atualizar os valores?`
      : `Oi, ${vendedor.nome}. Estou com a proposta ${numero}${escolhido ? ` do plano ${escolhido.nome}` : ""} e quero continuar.`,
  );
  const textoDoBotao = vencida ? "Pedir valores novos" : "Continuar pelo WhatsApp";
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
        <header className="capa">
          <div className="capa-topo">
            <MarcaCompleta altura={48} />
            <dl>
              <div>
                <dt>Proposta comercial</dt>
                <dd>Nº {numero}</dd>
              </div>
              <div>
                <dt>{vencida ? "Venceu em" : "Válida até"}</dt>
                <dd>{dia(p.valida_ate)}</dd>
              </div>
            </dl>
          </div>
          <div className="capa-texto">
            <p className={`selo-prazo ${vencida ? "vencido" : ""}`}>
              <Icone nome="relogio" tamanho={16} />
              {prazo}
            </p>
            <h1>
              {primeiroNome}, esta é a proteção para o seu {veiculo.modelo}
            </h1>
            <p>
              Preparada para {cliente.nome} por {vendedor.nome}, em {dia(p.retrato.data)}. Os valores não mudam até{" "}
              {dia(p.valida_ate)}.
            </p>
          </div>
          {/* Sem foto do veículo exato, o desenho é da marca: nunca a foto de outro carro. */}
          <span className="capa-desenho" aria-hidden="true">
            <Simbolo tamanho={420} />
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

        <section className="folha-parte" aria-labelledby="titulo-veiculo">
          <h2 id="titulo-veiculo" className="parte-titulo">
            Seu veículo
          </h2>
          <div className="veiculo">
            <div className="veiculo-nome">
              <LogoDaMontadora marca={veiculo.marca} tamanho={52} />
              <div>
                <small>
                  {marca} · {TIPOS[veiculo.tipo] ?? "Veículo"}
                </small>
                <b>{veiculo.modelo}</b>
              </div>
            </div>
            <dl className="ficha">
              <Dado rotulo="Ano" valor={veiculo.ano_modelo ? String(veiculo.ano_modelo) : "Não informado"} />
              {veiculo.placa && <Dado rotulo="Placa" valor={veiculo.placa} />}
              <Dado rotulo="Valor FIPE" valor={reais(veiculo.valor_fipe_centavos)} />
              <Dado rotulo="Circula em" valor={circula} />
            </dl>
          </div>
        </section>

        <section className="folha-parte" aria-labelledby="titulo-planos">
          <div className="parte-cabeca">
            <h2 id="titulo-planos" className="parte-titulo">
              {varios ? "Planos de proteção" : "O seu plano"}
            </h2>
            {varios && (
              <p>
                {escolhido
                  ? `${escolhido.nome} é o plano escolhido. Os outros ficam aqui para você comparar.`
                  : "Compare os planos e escolha com quem atende você."}
              </p>
            )}
          </div>
          <div className={`ofertas ${varios ? "" : "uma"}`}>
            {planos.map((x) => (
              <Oferta key={x.id} plano={x} varios={varios} mostrarAdesao={adesaoVaria || !varios} />
            ))}
          </div>
        </section>

        <section className="folha-parte" aria-labelledby="titulo-valores">
          <h2 id="titulo-valores" className="parte-titulo">
            Valores e condições
          </h2>
          <dl className="custos">
            <Custo
              icone="calendario"
              rotulo="Adesão"
              valor={
                adesaoVaria && !escolhido
                  ? r.planos.map((x) => `${x.nome}: ${reais(x.adesao_final_centavos)}`).join(" · ")
                  : reais(escolhido?.adesao_final_centavos ?? planos[0].adesao_final_centavos)
              }
              explica="Paga uma vez só, na entrada."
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
          <ul className="condicoes">
            <li>A mensalidade de cada plano já inclui os adicionais escolhidos e o desconto, quando houver.</li>
            <li>
              Os valores valem até {dia(p.valida_ate)} e foram calculados pela {r.tabela.nome}, para veículos
              que circulam em {circula}.
            </li>
          </ul>
        </section>

        <section className="folha-parte" aria-labelledby="titulo-servicos" id="servicos">
          <div className="parte-cabeca">
            <h2 id="titulo-servicos" className="parte-titulo">
              Serviços e coberturas
            </h2>
            <p>
              {varios
                ? "Tudo o que cada plano inclui, com os limites de cada serviço."
                : "Tudo o que o plano inclui, com os limites de cada serviço."}
            </p>
          </div>

          {diferentes.length > 0 && (
            <div className="comparativo">
              <h3>O que muda entre os planos</h3>
              <table>
                <thead>
                  <tr>
                    <th scope="col">Serviço</th>
                    {planos.map((x) => (
                      <th scope="col" key={x.id} className={x.selecionado ? "escolhido" : ""}>
                        {x.nome}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {diferentes.map((l) => (
                    <tr key={l.nome}>
                      <th scope="row">
                        <span className="servico-nome">
                          <span className="servico-icone"><Icone nome={iconeDoServico(l.nome)} tamanho={16} /></span>
                          {l.nome}
                        </span>
                      </th>
                      {l.porPlano.map((c, i) => (
                        <td key={planos[i].id} data-plano={planos[i].nome} className={planos[i].selecionado ? "escolhido" : ""}>
                          <Celula valor={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {comuns.length > 0 && (
            <div className="comuns">
              <h3>{varios ? `Em todos os planos (${comuns.length})` : `${comuns.length} serviços incluídos`}</h3>
              <ul>
                {comuns.map((l) => (
                  <li key={l.nome}>
                    <span className="servico-icone"><Icone nome={iconeDoServico(l.nome)} tamanho={16} /></span>
                    <span>{l.texto}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="folha-parte contato" aria-labelledby="titulo-contato">
          <div className="contato-pessoa">
            <span className="avatar" aria-hidden="true">
              {iniciais(vendedor.nome)}
            </span>
            <div>
              <small>Seu consultor</small>
              <h2 id="titulo-contato">{vendedor.nome}</h2>
              <a className="numeros" href={conversa} target="_blank" rel="noopener">
                {celular(vendedor.whatsapp)}
              </a>
            </div>
          </div>
          <div className="acoes nao-imprime">
            <a className="botao" href={conversa} target="_blank" rel="noopener">
              <Icone nome="conversa" />
              {textoDoBotao}
            </a>
            <SalvarPdf />
          </div>
        </section>

        <footer className="folha-rodape">
          <Marca tamanho={22} />
          <p>
            Proposta {numero}, emitida em {dia(p.retrato.data)}
            {vencida ? ` e vencida em ${dia(p.valida_ate)}` : ` e válida até ${dia(p.valida_ate)}`}. Os valores acima não
            mudam nesse período.
          </p>
        </footer>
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

function Dado({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <dt>{rotulo}</dt>
      <dd>{valor}</dd>
    </div>
  );
}

function Custo({ icone, rotulo, valor, explica }: { icone: NomeDoIcone; rotulo: string; valor: string; explica: string }) {
  return (
    <div>
      <dt>
        <Icone nome={icone} tamanho={18} />
        {rotulo}
      </dt>
      <dd>{valor}</dd>
      <dd className="explica">{explica}</dd>
    </div>
  );
}

function Celula({ valor }: { valor: Celula }) {
  if (valor === null)
    return (
      <span className="nao-inclui">
        <span aria-hidden="true">—</span>
        <span className="so-leitor">Não inclui</span>
      </span>
    );
  if (valor === true)
    return (
      <span className="inclui">
        <Icone nome="check" tamanho={16} />
        Incluído
      </span>
    );
  return <span>{valor}</span>;
}

function Oferta({ plano: p, varios, mostrarAdesao }: { plano: PlanoCotado; varios: boolean; mostrarAdesao: boolean }) {
  const marcados = p.adicionais.filter((a) => a.marcado);
  return (
    <article className={`oferta ${p.selecionado ? "escolhida" : ""}`} aria-label={`Plano ${p.nome}`}>
      {p.selecionado && varios && (
        <p className="oferta-faixa">
          <Icone nome="check" tamanho={14} />
          Plano escolhido
        </p>
      )}
      <h3>{p.nome}</h3>
      {p.descricao && <p className="oferta-descricao">{p.descricao}</p>}
      <p className="preco">
        {reais(p.mensalidade_final_centavos)}
        <small>/mês</small>
      </p>
      {p.desconto_centavos > 0 && (
        <p className="oferta-desconto">
          {p.cupom_pct}% de desconto: {reais(p.desconto_centavos)} a menos por mês
        </p>
      )}
      <dl className="oferta-dados">
        {mostrarAdesao && (
          <div>
            <dt>Adesão</dt>
            <dd>{reais(p.adesao_final_centavos)}</dd>
          </div>
        )}
        <div>
          <dt>Serviços</dt>
          <dd>{p.servicos.length === 1 ? "1 incluído" : `${p.servicos.length} incluídos`}</dd>
        </div>
      </dl>
      {marcados.length > 0 && (
        <div className="oferta-adicionais">
          <h4>Adicionais na mensalidade</h4>
          <ul>
            {marcados.map((a) => (
              <li key={a.id}>
                <span>{a.nome}</span>
                <span className="numeros">+ {reais(a.preco_centavos)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <a className="oferta-link nao-imprime" href="#servicos">
        Ver os serviços
        <Icone nome="seta" tamanho={16} />
      </a>
    </article>
  );
}
