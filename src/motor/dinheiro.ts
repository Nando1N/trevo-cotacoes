/**
 * R17: divide arredondando meio centavo para cima, só com inteiros.
 * Em ponto flutuante, 1806,105 pode virar 1806,10499… e perder o centavo.
 */
export function dividirMeioPraCima(numerador: number, divisor: number): number {
  const n = BigInt(numerador);
  const d = BigInt(divisor);
  return Number((n * 2n + d) / (d * 2n));
}

/** R15: bps são centésimos de por cento (700 = 7%). */
export function percentualEmBps(valorCentavos: number, bps: number): number {
  return dividirMeioPraCima(valorCentavos * bps, 10_000);
}

/** R22 */
export function aplicarCupom(valorCentavos: number, cupomPct: number): number {
  return dividirMeioPraCima(valorCentavos * (100 - cupomPct), 100);
}
