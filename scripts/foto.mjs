// Tira foto das telas para conferir: node --env-file=.env.local scripts/foto.mjs admin|vendedor|- largura caminho...
import { chromium } from "playwright";

const [quem, largura, ...caminhos] = process.argv.slice(2);
const base = process.env.URL_DO_APP ?? "http://localhost:4350";
const navegador = await chromium.launch({ channel: "chrome" });
const pagina = await navegador.newPage({ viewport: { width: Number(largura), height: Number(largura) < 700 ? 800 : 900 } });
pagina.on("console", (m) => m.type() === "error" && console.log("console:", m.text().slice(0, 300)));
pagina.on("pageerror", (e) => console.log("erro:", e.message.slice(0, 300)));
if (quem !== "-") {
  await pagina.goto(`${base}/entrar`);
  await pagina.fill("[name=email]", process.env[`SEED_${quem.toUpperCase()}_EMAIL`]);
  await pagina.fill("[name=senha]", process.env[`SEED_${quem.toUpperCase()}_SENHA`]);
  await pagina.click("main button");
  await pagina.waitForURL(`${base}/`);
}
for (const caminho of caminhos) {
  await pagina.goto(base + caminho, { waitUntil: "networkidle" });
  const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const nome = `test-results/${largura}${caminho.replace(/[^a-z0-9]+/gi, "_").slice(0, 60)}.png`;
  await pagina.screenshot({ path: nome, fullPage: true });
  console.log(nome, sobra > 0 ? `ROLAGEM LATERAL de ${sobra}px` : "ok");
}
await navegador.close();
