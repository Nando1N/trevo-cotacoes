// Grava o vídeo e as fotos do README e do manual, com preços inventados, no banco local:
//   npx supabase db reset --local && npm run carga && node --env-file=.env.local scripts/gravar.mjs conferencia
//   docker exec -i supabase_db_trevo-cotacoes psql -U postgres < scripts/precos-de-exemplo.sql && npm run demonstracao && node --env-file=.env.local scripts/gravar.mjs
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const base = "http://localhost:4350";
const FOTOS = "docs/imagens/telas";
const TMP = "test-results/gravacao";
const MESA = { width: 1360, height: 850 };
const CELULAR = { width: 390, height: 780 };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
mkdirSync(FOTOS, { recursive: true });

const navegador = await chromium.launch({ channel: "chrome" });

/** Seta do mouse e legenda. Ficam fora do body para não atrapalhar o React. */
function enfeites() {
  const montar = () => {
    if (document.getElementById("g-seta")) return;
    const seta = document.createElement("div");
    seta.id = "g-seta";
    seta.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 2l14 11-6.5 1L16 21l-3 1.4-3.5-7L5 19z" fill="#1a2220" stroke="#fff" stroke-width="1.6"/></svg>';
    seta.style.cssText = `position:fixed;z-index:99999;pointer-events:none;left:${sessionStorage.gx ?? 700}px;top:${sessionStorage.gy ?? 400}px;transition:transform .12s`;
    const legenda = document.createElement("div");
    legenda.id = "g-legenda";
    legenda.style.cssText = "position:fixed;z-index:99998;left:50%;bottom:28px;transform:translateX(-50%);background:#065f46;color:#fff;border-radius:14px;padding:14px 28px;box-shadow:0 8px 24px rgb(0 0 0 / .18);font:600 24px/1.25 var(--font-sans),sans-serif;white-space:nowrap;pointer-events:none";
    legenda.textContent = sessionStorage.gl ?? "";
    legenda.hidden = !sessionStorage.gl;
    document.documentElement.append(legenda, seta);
    addEventListener("mousemove", (e) => {
      seta.style.left = `${(sessionStorage.gx = e.clientX) - 5}px`;
      seta.style.top = `${(sessionStorage.gy = e.clientY) - 2}px`;
    }, true);
    addEventListener("mousedown", () => (seta.style.transform = "scale(.78)"), true);
    addEventListener("mouseup", () => (seta.style.transform = ""), true);
  };
  if (document.body) montar();
  else addEventListener("DOMContentLoaded", montar);
}

async function abrir(tamanho, escala, comSeta, tema = "claro") {
  const contexto = await navegador.newContext({ viewport: tamanho, deviceScaleFactor: escala, locale: "pt-BR", isMobile: !comSeta, hasTouch: !comSeta });
  await contexto.addCookies([{ name: "tema", value: tema, url: base }]);
  if (comSeta) await contexto.addInitScript(enfeites);
  return contexto.newPage();
}

async function entrar(pagina, quem) {
  await pagina.goto(`${base}/entrar`);
  await pagina.fill("[name=email]", process.env[`SEED_${quem}_EMAIL`]);
  await pagina.fill("[name=senha]", process.env[`SEED_${quem}_SENHA`]);
  await pagina.click("main button");
  await pagina.waitForURL(`${base}/`);
  await pagina.waitForLoadState("networkidle");
}

async function foto(pagina, nome, inteira = false) {
  const esconder = (h) => pagina.evaluate((h) => document.querySelectorAll("#g-seta,#g-legenda").forEach((e) => (e.style.opacity = h ? 0 : 1)), h);
  await esconder(true);
  await pagina.screenshot({ path: `${TMP}/${nome}.png`, fullPage: inteira });
  await esconder(false);
  execFileSync("magick", [`${TMP}/${nome}.png`, "-quality", "86", `${FOTOS}/${nome}.webp`]);
}

async function gravador(pagina, nome, escala) {
  const cdp = await pagina.context().newCDPSession(pagina);
  const quadros = [];
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const arquivo = `${nome}-${String(quadros.length).padStart(5, "0")}.jpg`;
    writeFileSync(`${TMP}/${arquivo}`, Buffer.from(data, "base64"));
    quadros.push({ arquivo, em: metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const t = pagina.viewportSize();
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: t.width * escala, maxHeight: t.height * escala });
  return async () => {
    const fim = Date.now() / 1000;
    await cdp.send("Page.stopScreencast");
    const linhas = quadros.map((q, i) => `file '${q.arquivo}'\nduration ${Math.max(0.01, (quadros[i + 1]?.em ?? fim) - q.em).toFixed(3)}`);
    writeFileSync(`${TMP}/${nome}.txt`, `${linhas.join("\n")}\nfile '${quadros.at(-1).arquivo}'\n`);
    console.log(nome, quadros.length, "quadros");
  };
}

if (process.argv[2] === "conferencia") {
  const pagina = await abrir(MESA, 1.5, false);
  await entrar(pagina, "ADMIN");
  await pagina.goto(`${base}/configuracao/conferencia`, { waitUntil: "networkidle" });
  await foto(pagina, "conferencia");
  await navegador.close();
  process.exit();
}

const p = await abrir(MESA, 1.5, true);
await entrar(p, "VENDEDOR");

const legenda = (texto) =>
  p.evaluate((t) => {
    sessionStorage.gl = t;
    const l = document.getElementById("g-legenda");
    l.textContent = t;
    l.hidden = !t;
  }, texto);
async function ir(alvo) {
  await alvo.scrollIntoViewIfNeeded();
  const c = await alvo.boundingBox();
  await p.mouse.move(c.x + Math.min(c.width / 2, 160), c.y + c.height / 2, { steps: 22 });
  await espera(220);
}
const clicar = async (alvo) => {
  await ir(alvo);
  await p.mouse.down();
  await espera(90);
  await p.mouse.up();
};
const digitar = async (alvo, texto, ritmo = 45) => {
  await clicar(alvo);
  await p.keyboard.type(texto, { delay: ritmo });
};

const parar = await gravador(p, "mesa", 1.5);
await legenda("O dia começa por quem precisa de retorno");
await espera(2600);
await foto(p, "inicio");
await clicar(p.getByRole("link", { name: /Nova negociação/ }).first());
await p.waitForURL(/nova$/);
await p.waitForLoadState("networkidle");

await legenda("Cliente e veículo na mesma tela");
await digitar(p.locator("[name=cliente_nome]"), "Lívia Arantes");
await digitar(p.locator("[name=cliente_celular]"), "11987654321", 30);
// Marca, modelo e estado são caixas de busca: digita, a lista abre, escolhe a opção.
const escolher = async (rotulo, texto, opcao) => {
  await digitar(p.getByRole("combobox", { name: rotulo }), texto, 40);
  const item = p.getByRole("option", { name: opcao }).first();
  await item.waitFor({ timeout: 30000 });
  await espera(400);
  await clicar(item);
};
await escolher("Marca", "Toyota", /^Toyota$/i);
await escolher("Modelo", "corolla xei 2.0", /^corolla xei 2\.0/i);
await legenda("A FIPE preenche o valor");
const ano = p.getByLabel("Ano do modelo");
await p.waitForFunction(() => [...document.querySelectorAll("select option")].some((o) => o.text.startsWith("2020")), null, { timeout: 30000 });
await ir(ano);
await ano.selectOption(await ano.evaluate((s) => [...s.options].find((o) => o.text.startsWith("2020")).value));
await p.waitForFunction(() => /\d/.test(document.querySelector("[name=valor_fipe_centavos]")?.value ?? ""), null, { timeout: 30000 });
await escolher("Estado onde circula", "São Paulo", /São Paulo/);
await espera(900);
await foto(p, "nova-negociacao", true);
await clicar(p.getByRole("button", { name: "Salvar e ver os planos" }));
await p.waitForURL(/cotar$/);
await p.waitForLoadState("networkidle");

await legenda("Os planos lado a lado, já com preço");
await espera(1500);
await foto(p, "planos");
await clicar(p.getByRole("button", { name: "Escolher Principal" }));
await espera(900);
await legenda("O desconto recalcula na hora");
await clicar(p.getByText("5%", { exact: true }));
await espera(1600);
await foto(p, "cotacao");
await clicar(p.getByRole("button", { name: "Gerar cotação" }));
await p.waitForURL(/negociacoes\/[0-9a-f-]+$/);
await p.waitForLoadState("networkidle");
await legenda("O WhatsApp abre com a mensagem pronta");
await espera(700);
await foto(p, "enviar", true);
await ir(p.getByRole("button", { name: "Enviar no WhatsApp" }));
await espera(1100);
const link = await p.getByRole("link", { name: "Ver proposta" }).first().getAttribute("href");
await clicar(p.getByRole("button", { name: "Já enviei de outro jeito" }));
await espera(900);
await parar();

const c = await abrir(CELULAR, 2, false);
await c.goto(base + link, { waitUntil: "networkidle" });
await foto(c, "proposta-celular");
const pararCelular = await gravador(c, "celular", 2);
await espera(1500);
const altura = await c.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let y = 0; y <= altura; y += 11) {
  await c.evaluate((y) => scrollTo(0, y), y);
  await espera(24);
}
await espera(900);
await pararCelular();

const d = await abrir({ width: 1100, height: 900 }, 1.5, false);
await d.goto(base + link, { waitUntil: "networkidle" });
await foto(d, "proposta", true);

const pararFim = await gravador(p, "fim", 1.5);
await legenda("O link foi aberto: hora de chamar");
await p.reload({ waitUntil: "networkidle" });
await espera(1800);
await clicar(p.getByRole("link", { name: "Funil", exact: true }).first());
await p.waitForURL(/negociacoes$/);
await p.waitForLoadState("networkidle");
await legenda("O funil anda junto com a venda");
await espera(2600);
await foto(p, "funil");
await pararFim();

const a = await abrir(MESA, 1.5, false);
await entrar(a, "ADMIN");
for (const [nome, caminho] of [["planos-configuracao", "/configuracao/planos"], ["tabelas", "/configuracao/tabelas"], ["cotacoes", "/cotacoes"]]) {
  await a.goto(base + caminho, { waitUntil: "networkidle" });
  await foto(a, nome);
}
await a.goto(`${base}/configuracao/regionais`, { waitUntil: "networkidle" });
await a.locator(".lista-lateral a").first().click();
await a.waitForLoadState("networkidle");
await foto(a, "regionais");
const e = await abrir(MESA, 1.5, false, "escuro");
await entrar(e, "VENDEDOR");
await e.goto(`${base}/negociacoes`, { waitUntil: "networkidle" });
await foto(e, "funil-escuro");

// Cartões do vídeo, com a marca oficial (docs/imagens/marca) no mesmo fundo da imagem de compartilhamento.
const logo = readFileSync("docs/imagens/marca/svg/horizontal/trevo-horizontal-fundo-claro.svg", "utf8").replace(/<\?xml[^>]*>/, "");
const icone = readFileSync("docs/imagens/marca/svg/icone/trevo-icone-mono-verde.svg", "utf8").replace(/<\?xml[^>]*>/, "");
const cartao = async (nome, miolo) => {
  const t = await abrir(MESA, 1, false);
  await t.goto(`${base}/entrar`, { waitUntil: "networkidle" });
  await t.evaluate(
    ([miolo, icone]) => {
      document.body.innerHTML = `<div style="position:fixed;inset:0;background:#f5f5f3;color:#1a2220;overflow:hidden"><div class="marca-dagua" style="position:absolute;right:-150px;bottom:-170px;width:720px;opacity:.07">${icone}</div>${miolo}</div>`;
      document.querySelectorAll("svg").forEach((s) => { s.removeAttribute("height"); s.style.width = "100%"; s.style.height = "auto"; });
      document.querySelector(".marca-dagua svg").style.width = "100%";
    },
    [miolo, icone],
  );
  await t.screenshot({ path: `${TMP}/${nome}.png` });
};
await cartao("abertura", `<div style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:56px"><div style="width:640px">${logo}</div><p style="font:500 38px/1.3 var(--font-sans);color:#4b5652">Do cliente à proposta, sem fazer conta.</p></div>`);
await cartao("fundo-celular", `<div style="position:absolute;left:96px;top:50%;transform:translateY(-50%);max-width:600px"><div style="width:260px;margin-bottom:56px">${logo}</div><p style="font:700 62px/1.1 var(--font-sans);letter-spacing:-.02em">O cliente abre no celular, sem login</p><p style="font:400 30px/1.4 var(--font-sans);margin-top:24px;color:#4b5652">Planos, serviços, o que ele paga e até quando vale.</p></div>`);
await navegador.close();

const ff = (...a) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...a], { cwd: TMP });
const h264 = ["-r", "30", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-crf", "20", "-preset", "slow", "-pix_fmt", "yuv420p"];
for (const n of ["mesa", "fim"]) ff("-f", "concat", "-i", `${n}.txt`, "-vf", "fps=30,scale=1360:850:out_color_matrix=bt709:out_range=tv,setsar=1", ...h264, `${n}.mp4`);
for (const [n, s] of [["inicio-cartao", 2], ["final-cartao", 2.6]]) ff("-loop", "1", "-t", String(s), "-i", "abertura.png", "-vf", "scale=out_color_matrix=bt709:out_range=tv,setsar=1", ...h264, `${n}.mp4`);
ff("-loop", "1", "-i", "fundo-celular.png", "-f", "concat", "-i", "celular.txt", "-filter_complex",
  "[1:v]fps=30,scale=374:748,setsar=1,pad=390:764:8:8:color=0x1a2220[c];[0:v][c]overlay=860:43:shortest=1:format=gbrp,scale=out_color_matrix=bt709:out_range=tv,setsar=1", ...h264, "celular.mp4");
writeFileSync(`${TMP}/tudo.txt`, ["inicio-cartao", "mesa", "celular", "fim", "final-cartao"].map((n) => `file '${n}.mp4'`).join("\n"));
ff("-f", "concat", "-i", "tudo.txt", "-c", "copy", "-movflags", "+faststart", "demonstracao.mp4");
ff("-i", "demonstracao.mp4", "-vf", "fps=10,scale=900:-2:flags=lanczos", "-c:v", "libwebp_anim", "-q:v", "62", "-compression_level", "6", "-loop", "0", "demonstracao.webp");
for (const x of ["mp4", "webp"]) copyFileSync(`${TMP}/demonstracao.${x}`, `docs/imagens/demonstracao.${x}`);
