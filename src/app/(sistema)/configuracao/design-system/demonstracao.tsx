"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Marca, MarcaCompleta, Simbolo } from "@/componentes/marca";
import type { Tema } from "@/componentes/tema";
import {
  Alerta,
  AreaDeTexto,
  Avatar,
  BarraLateral,
  Botao,
  BotaoIcone,
  Busca,
  CabecalhoDaPagina,
  CaixaDeMarcar,
  Campo,
  Carregando,
  Cartao,
  Confirmacao,
  Data,
  Dica,
  Entrada,
  Esqueleto,
  Grupo,
  Interruptor,
  Janela,
  LinkTexto,
  MenuSuspenso,
  Metrica,
  Metricas,
  MolduraDoApp,
  OpcaoUnica,
  ProvedorDeAvisos,
  Segmentos,
  Selecao,
  Selo,
  SeletorDeTema,
  Situacao,
  Tabela,
  Trilha,
  useAvisar,
  Vazio,
  type GrupoDaBarra,
} from "@/ds";
import "./demonstracao.css";

export function Demonstracao({ tema }: { tema: Tema }) {
  return (
    <ProvedorDeAvisos>
      <div className="ds ds-demo">
        <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Design System" }]} />
        <CabecalhoDaPagina
          sobrelinha={<Selo tom="primario">Versão 1.0</Selo>}
          titulo="Design System"
          descricao="Tokens, tipografia e componentes do Trevo. Cada exemplo abaixo é o componente de verdade e muda junto com o tema."
          acoes={<SeletorDeTema inicial={tema} />}
        />
        <nav className="ds-demo-indice" aria-label="Nesta página">
          {SECOES.map(([id, nome]) => (
            <a key={id} href={`#${id}`} className="ds-link">
              {nome}
            </a>
          ))}
        </nav>
        <SecaoMarca />
        <SecaoCores />
        <SecaoTipografia />
        <SecaoMedidas />
        <SecaoAcoes />
        <SecaoFormulario />
        <SecaoDados />
        <SecaoRetorno />
        <SecaoNavegacao tema={tema} />
      </div>
    </ProvedorDeAvisos>
  );
}

const SECOES = [
  ["marca", "Marca"],
  ["cores", "Cores"],
  ["tipografia", "Tipografia"],
  ["medidas", "Espaço, raio e sombra"],
  ["acoes", "Botões e links"],
  ["formulario", "Formulário"],
  ["dados", "Dados"],
  ["retorno", "Retorno"],
  ["navegacao", "Navegação"],
] as const;

function Secao({ id, titulo, children, descricao }: { id: string; titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <section className="ds-demo-secao" id={id} aria-labelledby={`${id}-titulo`}>
      <header>
        <h2 className="ds-h2" id={`${id}-titulo`}>
          {titulo}
        </h2>
        {descricao && <p className="ds-muted">{descricao}</p>}
      </header>
      {children}
    </section>
  );
}

function Exemplo({ rotulo, children, coluna }: { rotulo: string; children: ReactNode; coluna?: boolean }) {
  return (
    <div className="ds-demo-exemplo">
      <span className="ds-sobrelinha">{rotulo}</span>
      <div className={coluna ? "ds-demo-coluna" : "ds-demo-linha"}>{children}</div>
    </div>
  );
}

/* ---------- marca ---------- */
function SecaoMarca() {
  return (
    <Secao id="marca" titulo="Marca" descricao="O trevo de quatro pétalas. Não redesenhar, não esticar, não aplicar sombra ou degradê.">
      <div className="ds-demo-grade">
        <Cartao>
          <span className="ds-sobrelinha">Completa, a partir de 160 px</span>
          <MarcaCompleta altura={72} />
        </Cartao>
        <Cartao>
          <span className="ds-sobrelinha">Compacta: menu e cabeçalho</span>
          <Marca tamanho={40} />
        </Cartao>
        <div className="ds-cartao ds-demo-sobre-verde">
          <span className="ds-sobrelinha">Sobre o verde</span>
          <Marca tamanho={40} />
        </div>
        <Cartao>
          <span className="ds-sobrelinha">Símbolo</span>
          <div className="ds-demo-linha">
            <Simbolo tamanho={56} />
            <Simbolo tamanho={32} />
            <Simbolo tamanho={20} />
          </div>
        </Cartao>
      </div>
    </Secao>
  );
}

/* ---------- cores ---------- */
const CORES: [string, [string, string][]][] = [
  ["Superfícies", [["--background", "Fundo da página"], ["--surface", "Superfície"], ["--surface-secondary", "Superfície secundária"], ["--surface-elevated", "Elevada (janela, menu)"], ["--border", "Borda"], ["--border-control", "Borda de campo"]]],
  ["Texto", [["--foreground", "Texto"], ["--muted", "Texto de apoio"], ["--subtle", "Legenda"], ["--primary-text", "Verde como letra"]]],
  ["Marca e ação", [["--primary", "Primária"], ["--primary-hover", "Primária, hover"], ["--primary-subtle", "Primária suave"], ["--accent", "Destaque"], ["--focus-ring", "Anel de foco"], ["--warning-solid", "Âmbar da marca"]]],
  ["Estados", [["--success", "Sucesso"], ["--warning", "Atenção"], ["--danger", "Perigo"], ["--info", "Informação"]]],
];

function SecaoCores() {
  const raiz = useRef<HTMLDivElement>(null);
  const [hex, setHex] = useState<Record<string, string>>({});
  // Lê a cor que o navegador resolveu, no tema atual, e atualiza quando o tema muda.
  useEffect(() => {
    const ler = () => {
      const valores: Record<string, string> = {};
      raiz.current?.querySelectorAll<HTMLElement>("[data-token]").forEach((el) => {
        const [r, g, b] = getComputedStyle(el).backgroundColor.match(/\d+/g)!.map(Number);
        valores[el.dataset.token!] = `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
      });
      setHex(valores);
    };
    ler();
    const alvo = document.querySelector("[data-tema]");
    const vigia = new MutationObserver(() => requestAnimationFrame(ler));
    if (alvo) vigia.observe(alvo, { attributes: true });
    const sistema = matchMedia("(prefers-color-scheme: dark)");
    sistema.addEventListener("change", ler);
    return () => (vigia.disconnect(), sistema.removeEventListener("change", ler));
  }, []);

  return (
    <Secao id="cores" titulo="Cores" descricao="Tokens semânticos: o componente pede o papel (texto, borda, primária), e o tema escolhe o valor.">
      <div ref={raiz} className="ds-demo-cores">
        {CORES.map(([grupo, cores]) => (
          <div key={grupo}>
            <h3 className="ds-h3">{grupo}</h3>
            <ul>
              {cores.map(([token, nome]) => (
                <li key={token}>
                  <span className="ds-demo-amostra" data-token={token} style={{ background: `var(${token})` }} />
                  <span>
                    <b>{nome}</b>
                    <code>{token}</code>
                    <small className="ds-num">{hex[token] ?? " "}</small>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Secao>
  );
}

/* ---------- tipografia ---------- */
const TIPOS: [string, string, string][] = [
  ["ds-display", "Display", "Inter Bold · 36 a 48 px · -2,2%"],
  ["ds-h1", "Título 1", "Inter Bold · 28 a 32 px"],
  ["ds-h2", "Título 2", "Inter Semibold · 22 a 24 px"],
  ["ds-h3", "Título 3", "Inter Semibold · 18 a 19 px"],
  ["ds-body-lg", "Texto grande", "Inter Regular · 17 px · altura 1,6"],
  ["ds-body", "Texto", "Inter Regular · 15 px · altura 1,6"],
  ["ds-body-sm", "Texto pequeno", "Inter Regular · 13 px"],
  ["ds-label", "Rótulo", "Inter Medium · 13 px"],
  ["ds-caption", "Legenda", "Inter Medium · 12 px"],
];

function SecaoTipografia() {
  return (
    <Secao id="tipografia" titulo="Tipografia" descricao="Inter, uma família só. Os títulos crescem com a tela entre 360 e 1280 px.">
      <div className="ds-demo-tipos">
        {TIPOS.map(([classe, nome, spec]) => (
          <div key={classe}>
            <span className="ds-caption">
              {nome} · <code>.{classe}</code>
              <br />
              {spec}
            </span>
            <p className={classe}>Proteção do seu carro, sem complicação</p>
          </div>
        ))}
        <div>
          <span className="ds-caption">
            Número financeiro · <code>.ds-num-lg</code>
            <br />
            Inter Semibold · algarismos de largura igual
          </span>
          <p className="ds-num-lg">
            R$ 1.234,56 <small>por mês</small>
          </p>
        </div>
        <div>
          <span className="ds-caption">
            Coluna de valores · <code>.ds-num</code>
            <br />
            As vírgulas se alinham
          </span>
          <ul className="ds-num ds-demo-valores">
            <li>R$ 111,10</li>
            <li>R$ 1.888,90</li>
            <li>R$ 74,00</li>
          </ul>
        </div>
      </div>
    </Secao>
  );
}

/* ---------- medidas ---------- */
function SecaoMedidas() {
  return (
    <Secao id="medidas" titulo="Espaço, raio e sombra" descricao="Espaço em passos de 4 px. Três raios. Sombra só no que flutua.">
      <div className="ds-demo-grade">
        <Exemplo rotulo="Espaço" coluna>
          {[1, 2, 3, 4, 6, 8, 12, 16].map((n) => (
            <span key={n} className="ds-demo-espaco">
              <i style={{ width: `var(--space-${n})` }} />
              <code>--space-{n}</code>
            </span>
          ))}
        </Exemplo>
        <Exemplo rotulo="Raio">
          {["sm", "md", "lg", "xl"].map((r) => (
            <span key={r} className="ds-demo-raio" style={{ borderRadius: `var(--radius-${r})` }}>
              {r}
            </span>
          ))}
        </Exemplo>
        <Exemplo rotulo="Sombra">
          {["sm", "md", "lg"].map((s) => (
            <span key={s} className="ds-demo-sombra" style={{ boxShadow: `var(--shadow-${s})` }}>
              {s}
            </span>
          ))}
        </Exemplo>
        <Exemplo rotulo="Altura de controle">
          {["sm", "md", "lg"].map((s) => (
            <span key={s} className="ds-demo-altura" style={{ height: `var(--control-${s})` }}>
              {s}
            </span>
          ))}
        </Exemplo>
      </div>
    </Secao>
  );
}

/* ---------- ações ---------- */
function SecaoAcoes() {
  const avisar = useAvisar();
  const [carregando, setCarregando] = useState(false);
  const clicou = (o: string) => () => avisar(`Você clicou em ${o}.`);
  return (
    <Secao id="acoes" titulo="Botões e links" descricao="Uma ação primária por tela. As outras são secundárias ou terciárias.">
      <Exemplo rotulo="Variantes">
        <Botao onClick={clicou("Primário")}>Gerar cotação</Botao>
        <Botao variante="secundario" onClick={clicou("Secundário")}>
          Ver proposta
        </Botao>
        <Botao variante="terciario" onClick={clicou("Terciário")}>
          Combinar outro valor
        </Botao>
        <Botao variante="perigo" icone="lixeira" onClick={clicou("Excluir")}>
          Excluir
        </Botao>
      </Exemplo>
      <Exemplo rotulo="Tamanhos e ícone">
        <Botao tamanho="sm" icone="mais" onClick={clicou("Pequeno")}>
          Pequeno
        </Botao>
        <Botao icone="conversa" onClick={clicou("Médio")}>
          Enviar no WhatsApp
        </Botao>
        <Botao tamanho="lg" onClick={clicou("Grande")}>
          Grande
        </Botao>
        <BotaoIcone icone="copiar" rotulo="Copiar link" variante="secundario" onClick={clicou("Copiar link")} />
        <BotaoIcone icone="mais-opcoes" rotulo="Mais opções" onClick={clicou("Mais opções")} />
      </Exemplo>
      <Exemplo rotulo="Estados">
        <div className="ds-demo-estado">
          <Botao onClick={clicou("Normal")}>Normal</Botao>
          <span className="ds-caption">normal</span>
        </div>
        {(["hover", "ativo", "foco"] as const).map((e) => (
          <div className="ds-demo-estado" key={e}>
            <Botao data-estado={e} onClick={clicou(e)}>
              {e === "hover" ? "Hover" : e === "ativo" ? "Ativo" : "Foco"}
            </Botao>
            <span className="ds-caption">{e}</span>
          </div>
        ))}
        <div className="ds-demo-estado">
          <Botao disabled>Desativado</Botao>
          <span className="ds-caption">desativado</span>
        </div>
        <div className="ds-demo-estado">
          <Botao
            carregando={carregando}
            onClick={() => {
              setCarregando(true);
              setTimeout(() => (setCarregando(false), avisar("Pronto: terminou de carregar.")), 1600);
            }}
          >
            Salvar
          </Botao>
          <span className="ds-caption">carregando (clique)</span>
        </div>
      </Exemplo>
      <Exemplo rotulo="Link">
        <p>
          Veja o <LinkTexto href="/configuracao/design-system#formulario">formulário</LinkTexto> ou volte ao{" "}
          <LinkTexto href="/">início</LinkTexto>.
        </p>
      </Exemplo>
    </Secao>
  );
}

/* ---------- formulário ---------- */
function SecaoFormulario() {
  const [cupom, setCupom] = useState("0");
  const [aviso, setAviso] = useState(true);
  return (
    <Secao id="formulario" titulo="Formulário" descricao="Rótulo sempre visível, ajuda embaixo e erro no próprio campo, ligado por aria-describedby.">
      <div className="ds-grade-campos">
        <Campo rotulo="Nome do cliente">
          <Entrada name="ds-nome" placeholder="Como está no documento" autoComplete="off" />
        </Campo>
        <Campo rotulo="Celular com DDD" ajuda="Para enviar a proposta pelo WhatsApp.">
          <Entrada name="ds-celular" inputMode="tel" defaultValue="(11) 98765-4321" />
        </Campo>
        <Campo rotulo="E-mail" opcional erro="Falta o @. Confira o e-mail.">
          <Entrada name="ds-email" type="email" defaultValue="cliente.exemplo.com" />
        </Campo>
        <Campo rotulo="Valor FIPE" ajuda="Vem da busca, e você pode corrigir.">
          <Entrada name="ds-fipe" prefixo="R$" numerico defaultValue="85.000,00" />
        </Campo>
        <Campo rotulo="Estado onde circula">
          <Selecao name="ds-uf" defaultValue="SP">
            <option value="MG">Minas Gerais</option>
            <option value="RJ">Rio de Janeiro</option>
            <option value="SP">São Paulo</option>
          </Selecao>
        </Campo>
        <Campo rotulo="Data da cotação">
          <Data name="ds-data" defaultValue="2026-12-16" />
        </Campo>
        <Campo rotulo="Placa" ajuda="Desativado: a placa vem da negociação.">
          <Entrada name="ds-placa" defaultValue="ABC1D23" disabled />
        </Campo>
        <div data-largo>
          <Campo rotulo="Observações" opcional>
            <AreaDeTexto name="ds-obs" placeholder="O que o cliente pediu" />
          </Campo>
        </div>
      </div>
      <div className="ds-demo-grade">
        <Grupo legenda="Adicionais">
          <CaixaDeMarcar name="ds-adicional" rotulo="Carro reserva: +15 dias" descricao="+ R$ 29,90 por mês" defaultChecked />
          <CaixaDeMarcar name="ds-adicional" rotulo="Vidros em geral" descricao="+ R$ 19,90 por mês" />
          <CaixaDeMarcar name="ds-adicional" rotulo="Rastreador" descricao="Não exigido para este valor" disabled />
        </Grupo>
        <Grupo legenda="Plano">
          <OpcaoUnica name="ds-plano" rotulo="Essencial" defaultChecked />
          <OpcaoUnica name="ds-plano" rotulo="Principal" />
          <OpcaoUnica name="ds-plano" rotulo="Sem plano por enquanto" />
        </Grupo>
        <Grupo legenda="Preferências">
          <Interruptor
            name="ds-aviso"
            rotulo="Avisar quando o link for aberto"
            checked={aviso}
            onChange={(e) => setAviso(e.target.checked)}
          />
          <Interruptor name="ds-off" rotulo="Indisponível" disabled />
        </Grupo>
        <div className="ds-campo">
          <Segmentos
            nome="ds-cupom"
            legenda="Cupom na mensalidade"
            valor={cupom}
            aoMudar={setCupom}
            opcoes={[
              { valor: "0", rotulo: "Sem" },
              { valor: "5", rotulo: "5%" },
              { valor: "10", rotulo: "10%" },
              { valor: "15", rotulo: "15%" },
            ]}
          />
          <span className="ds-campo-ajuda">Escolhido: {cupom === "0" ? "sem cupom" : `${cupom}%`}.</span>
        </div>
      </div>
      <Exemplo rotulo="Busca">
        <div className="ds-demo-busca">
          <Busca rotulo="Buscar cliente ou placa" name="ds-busca" />
        </div>
      </Exemplo>
    </Secao>
  );
}

/* ---------- dados ---------- */
type Negociacao = { id: string; cliente: string; veiculo: string; valor: number; etapa: string; tom: "primario" | "atencao" | "sucesso" | "neutro" };
const NEGOCIACOES: Negociacao[] = [
  { id: "1", cliente: "Ana Exemplo", veiculo: "Hatch 1.0 2021", valor: 18990, etapa: "Proposta enviada", tom: "primario" },
  { id: "2", cliente: "Bruno Exemplo", veiculo: "Sedã 2.0 2020", valor: 24990, etapa: "Vence amanhã", tom: "atencao" },
  { id: "3", cliente: "Carla Exemplo", veiculo: "Moto 160 2023", valor: 9990, etapa: "Venda", tom: "sucesso" },
];
const reais = (c: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(c / 100);

function SecaoDados() {
  const avisar = useAvisar();
  return (
    <Secao id="dados" titulo="Dados" descricao="Valores de exemplo. Cartão só quando agrupa algo que se lê junto.">
      <Exemplo rotulo="Métricas" coluna>
        <Metricas>
          <Metrica rotulo="Negociações abertas" valor="12" />
          <Metrica rotulo="Propostas enviadas hoje" valor="4" variacao="2 a mais que ontem" tom="sucesso" />
          <Metrica rotulo="Vendas neste mês" valor="3" variacao="1 a menos que novembro" tom="perigo" />
        </Metricas>
      </Exemplo>
      <div className="ds-demo-grade">
        <Cartao as="article">
          <header>
            <h3 className="ds-h3">Principal</h3>
            <Selo tom="destaque">Escolhido</Selo>
          </header>
          <p className="ds-num-lg">
            R$ 199,90 <small>por mês</small>
          </p>
          <p className="ds-muted">Adesão de R$ 300,00, uma vez só.</p>
          <Botao larguraCheia onClick={() => avisar("Plano Principal escolhido.")}>
            Escolher Principal
          </Botao>
        </Cartao>
        <Cartao compacto>
          <span className="ds-sobrelinha">Selos</span>
          <div className="ds-demo-linha">
            <Selo>Novo lead</Selo>
            <Selo tom="primario">Cotação</Selo>
            <Selo tom="sucesso">Venda</Selo>
            <Selo tom="atencao">Vence amanhã</Selo>
            <Selo tom="perigo">Perdida</Selo>
            <Selo tom="info">Link aberto</Selo>
            <Selo tom="destaque">Escolhido</Selo>
          </div>
          <span className="ds-sobrelinha">Situação</span>
          <div className="ds-demo-coluna">
            <Situacao tom="sucesso">Ativo</Situacao>
            <Situacao tom="info" pulsar>
              Link aberto agora
            </Situacao>
            <Situacao tom="atencao">Proposta vence amanhã</Situacao>
            <Situacao tom="perigo">Bloqueado</Situacao>
          </div>
          <span className="ds-sobrelinha">Avatar e dica</span>
          <div className="ds-demo-linha">
            <Avatar nome="Rafael Exemplo" tamanho="sm" />
            <Avatar nome="Helena Exemplo" />
            <Avatar nome="Trevo" tamanho="lg" />
            <Dica texto="A participação só é paga se houver evento.">
              <button type="button" className="ds-botao ds-botao-icone" data-variante="terciario" aria-label="O que é participação?" onClick={() => avisar("A dica também aparece no foco do teclado.")}>
                ?
              </button>
            </Dica>
          </div>
        </Cartao>
      </div>
      <Exemplo rotulo="Tabela" coluna>
        <Tabela
          legenda="Negociações de exemplo"
          chave={(n) => n.id}
          linhas={NEGOCIACOES}
          colunas={[
            { titulo: "Cliente", valor: (n) => <><b>{n.cliente}</b><small>{n.veiculo}</small></> },
            { titulo: "Situação", valor: (n) => <Selo tom={n.tom}>{n.etapa}</Selo> },
            { titulo: "Mensalidade", valor: (n) => reais(n.valor), numero: true },
          ]}
        />
      </Exemplo>
      <Cartao>
        <Vazio
          icone="funil"
          titulo="Nenhuma negociação nesta etapa"
          acao={<Botao icone="mais" onClick={() => avisar("Aqui abriria a nova negociação.")}>Nova negociação</Botao>}
        >
          Quando um cliente chegar a esta etapa, ele aparece aqui.
        </Vazio>
      </Cartao>
    </Secao>
  );
}

/* ---------- retorno ---------- */
function SecaoRetorno() {
  const avisar = useAvisar();
  const [janela, setJanela] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  return (
    <Secao id="retorno" titulo="Retorno" descricao="Alerta fica na página. Aviso some sozinho. Janela pede uma decisão.">
      <div className="ds-demo-coluna">
        <Alerta titulo="Proposta enviada">O link foi copiado. Quando o cliente abrir, aparece “Link aberto”.</Alerta>
        <Alerta tom="sucesso" titulo="Cotação gerada">Os valores ficam guardados como estão hoje.</Alerta>
        <Alerta tom="atencao" titulo="Fora da tabela" acoes={<Botao tamanho="sm" variante="secundario" onClick={() => avisar("Aqui abriria a correção do veículo.")}>Corrigir veículo</Botao>}>
          O valor FIPE passa do teto da categoria.
        </Alerta>
        <Alerta tom="perigo" titulo="Não deu para salvar">A conexão caiu. Nada se perdeu: tente de novo.</Alerta>
      </div>
      <Exemplo rotulo="Janela, diálogo, menu e aviso">
        <Botao variante="secundario" onClick={() => setJanela(true)}>
          Abrir janela
        </Botao>
        <Botao variante="secundario" onClick={() => setConfirmar(true)}>
          Marcar como perdida
        </Botao>
        <MenuSuspenso
          rotulo="Mais ações"
          itens={[
            { rotulo: "Copiar link", icone: "copiar", aoEscolher: () => avisar("Link copiado.") },
            { rotulo: "Ver proposta", icone: "documento", aoEscolher: () => avisar("Aqui abriria a proposta.") },
            "divisor",
            { rotulo: "Excluir", icone: "lixeira", perigo: true, aoEscolher: () => avisar("Excluir pediria confirmação.", "atencao") },
          ]}
        />
        <Botao variante="secundario" onClick={() => avisar("Proposta enviada para o cliente.")}>
          Mostrar aviso
        </Botao>
        <Botao variante="secundario" onClick={() => avisar("Não deu para enviar. Tente de novo.", "perigo")}>
          Aviso de erro
        </Botao>
      </Exemplo>
      <Exemplo rotulo="Carregando e esqueleto">
        <Carregando>Buscando na FIPE</Carregando>
        <div className="ds-demo-esqueleto" aria-hidden="true">
          <Esqueleto forma="circulo" largura="2.5rem" altura="2.5rem" />
          <span>
            <Esqueleto largura="60%" />
            <Esqueleto largura="90%" />
          </span>
        </div>
      </Exemplo>
      <Janela
        aberta={janela}
        aoFechar={() => setJanela(false)}
        titulo="Combinar outro valor de adesão"
        descricao="O valor combinado aparece na proposta no lugar da adesão da tabela."
        rodape={
          <>
            <Botao variante="secundario" onClick={() => setJanela(false)}>
              Cancelar
            </Botao>
            <Botao onClick={() => (setJanela(false), avisar("Adesão combinada: R$ 150,00."))}>Usar este valor</Botao>
          </>
        }
      >
        <Campo rotulo="Adesão combinada">
          <Entrada name="ds-adesao" prefixo="R$" numerico defaultValue="150,00" />
        </Campo>
      </Janela>
      <Confirmacao
        aberta={confirmar}
        titulo="Marcar como perdida?"
        descricao="A negociação sai do funil. Dá para reabrir depois, pelo histórico."
        confirmar="Marcar como perdida"
        perigo
        aoFechar={() => setConfirmar(false)}
        aoConfirmar={() => (setConfirmar(false), avisar("Negociação marcada como perdida.", "atencao"))}
      />
    </Secao>
  );
}

/* ---------- navegação ---------- */
const GRUPOS_DEMO: GrupoDaBarra[] = [
  {
    titulo: "Operação",
    itens: [
      { href: "/", rotulo: "Início", icone: "inicio" },
      { href: "/negociacoes", rotulo: "Funil", icone: "funil", contador: 6 },
      { href: "/negociacoes/nova", rotulo: "Nova negociação", icone: "mais" },
      { href: "/cotacoes", rotulo: "Histórico e propostas", icone: "documento" },
    ],
  },
  {
    titulo: "Administração",
    itens: [
      { href: "/configuracao/tabelas", rotulo: "Tabelas de preços", icone: "tabela" },
      { href: "/configuracao/usuarios", rotulo: "Usuários", icone: "grupo" },
      { href: "/configuracao/design-system", rotulo: "Design System", icone: "camadas" },
    ],
  },
];

function SecaoNavegacao({ tema }: { tema: Tema }) {
  const pessoa = { nome: "Helena Exemplo", detalhe: "Administrador, Ligados Internos" };
  const conteudo = (
    <div className="ds-demo-miolo">
      <Trilha passos={[{ rotulo: "Configuração", href: "/configuracao/regionais" }, { rotulo: "Design System" }]} />
      <h3 className="ds-h2">Conteúdo da página</h3>
      <p className="ds-muted">Abaixo de 1024 px de largura, a barra vira gaveta: botão no topo, Esc fecha.</p>
    </div>
  );
  return (
    <Secao
      id="navegacao"
      titulo="Navegação"
      descricao="Operação em cima, administração embaixo. Item atual com fundo verde suave. Quem está usando e o tema ficam no pé."
    >
      <div className="ds-demo-molduras">
        <div className="ds-demo-moldura" data-tamanho="computador">
          <span className="ds-sobrelinha">Computador</span>
          <div>
            <MolduraDoApp previa barra={(id) => <BarraLateral id={id} grupos={GRUPOS_DEMO} pessoa={pessoa} tema={tema} />}>
              {conteudo}
            </MolduraDoApp>
          </div>
        </div>
        <div className="ds-demo-moldura" data-tamanho="celular">
          <span className="ds-sobrelinha">Celular</span>
          <div>
            <MolduraDoApp previa barra={(id) => <BarraLateral id={`${id}-celular`} grupos={GRUPOS_DEMO} pessoa={pessoa} tema={tema} />}>
              {conteudo}
            </MolduraDoApp>
          </div>
        </div>
      </div>
    </Secao>
  );
}
