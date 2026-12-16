/**
 * Organiza os serviços gravados na cotação para a proposta. Só lê o texto que o motor gravou
 * ("Nome — detalhe"): não cria, não esconde e não resume serviço nenhum.
 */

/** O motor junta nome e detalhe com este separador (src/motor/cotar.ts). */
const SEPARADOR = " — ";

/** Na célula: o detalhe do serviço naquele plano, `true` se vem sem detalhe, `null` se o plano não tem. */
export type Celula = string | true | null;
export type LinhaDeServico = { nome: string; texto: string; porPlano: Celula[] };

const partir = (servico: string): [string, string | null] => {
  const i = servico.indexOf(SEPARADOR);
  return i < 0 ? [servico, null] : [servico.slice(0, i), servico.slice(i + SEPARADOR.length)];
};

/**
 * Junta os serviços dos planos pelo nome, na ordem em que aparecem na proposta.
 * `comuns`: o plano inteiro tem, com o mesmo detalhe. `diferentes`: falta em algum plano ou muda o detalhe.
 * Com um plano só, tudo é comum.
 */
export function compararServicos(planos: { servicos: string[] }[]) {
  const ordem: string[] = [];
  const vistos = new Set<string>();
  const mapas = planos.map((p) => {
    const m = new Map<string, string | true>();
    for (const s of p.servicos) {
      const [nome, detalhe] = partir(s);
      m.set(nome, detalhe ?? true);
      if (!vistos.has(nome)) {
        vistos.add(nome);
        ordem.push(nome);
      }
    }
    return m;
  });
  const linhas: LinhaDeServico[] = ordem.map((nome) => {
    const porPlano = mapas.map((m) => m.get(nome) ?? null);
    const unico = porPlano.find((c) => c !== null);
    return { nome, texto: typeof unico === "string" ? `${nome}${SEPARADOR}${unico}` : nome, porPlano };
  });
  const igual = (l: LinhaDeServico) => l.porPlano.every((c) => c !== null && c === l.porPlano[0]);
  return { comuns: linhas.filter(igual), diferentes: linhas.filter((l) => !igual(l)) };
}
