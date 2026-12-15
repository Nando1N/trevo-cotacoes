import { NextResponse, type NextRequest } from "next/server";
import { bancoDoUsuario } from "@/banco/servidor";
import { normalizar } from "@/motor/veiculos";

/** Marcas e modelos das nossas listas: a sugestão que resta quando a FIPE não responde. */
export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams;
  const banco = await bancoDoUsuario();
  const marca = q.get("marca");
  const consulta = banco
    .from("veiculo_marcas")
    .select(marca ? "marca, versoes, categorias!inner(tipo_veiculo)" : "marca, categorias!inner(tipo_veiculo)")
    .eq("categorias.tipo_veiculo", q.get("tipo") ?? "carro");
  const { data, error } = await (marca ? consulta.eq("marca_normalizada", normalizar(marca)) : consulta);
  if (error) return NextResponse.json({ erro: "Não foi possível ler a lista." }, { status: 500 });
  const linhas = data as unknown as { marca: string; versoes?: string[] }[];
  const nomes = linhas.flatMap((l) => l.versoes ?? [l.marca]);
  return NextResponse.json([...new Set(nomes)].sort((a, b) => a.localeCompare(b)));
}
