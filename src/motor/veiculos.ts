import type { Categoria, ListaDeVeiculos, MarcaDaLista, TipoVeiculo } from "./tipos";

/** R7: sem acento, maiúscula, só letra e número. */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

type Achado = {
  categoria: Categoria;
  marca: MarcaDaLista;
  /** Versão exata vale infinito, para vencer qualquer família. */
  forca: number;
};

/**
 * R5 a R8. Junta os achados de todas as categorias antes de escolher: parar no primeiro
 * erraria quando a família está numa categoria e a versão exata em outra.
 */
export function acharCategoria(
  tipo: TipoVeiculo,
  marca: string,
  modelo: string,
  categorias: Categoria[],
  lista: ListaDeVeiculos,
): Achado | null {
  const marcaProcurada = normalizar(marca);
  const modeloProcurado = normalizar(modelo);
  if (!marcaProcurada || !modeloProcurado) return null;

  const achados: Achado[] = [];
  for (const categoria of categorias.filter((c) => c.tipo_veiculo === tipo)) {
    for (const item of lista[categoria.id] ?? []) {
      if (normalizar(item.marca) !== marcaProcurada) continue;

      if (item.versoes.some((v) => normalizar(v) === modeloProcurado)) {
        achados.push({ categoria, marca: item, forca: Infinity });
        continue;
      }
      const tamanhos = item.familias
        .map(normalizar)
        .filter((f) => f && modeloProcurado.startsWith(f))
        .map((f) => f.length);
      if (tamanhos.length) achados.push({ categoria, marca: item, forca: Math.max(...tamanhos) });
    }
  }

  achados.sort((a, b) =>
    a.forca === b.forca ? a.categoria.desempate - b.categoria.desempate : b.forca > a.forca ? 1 : -1,
  );
  return achados[0] ?? null;
}
