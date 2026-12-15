import { NextResponse, type NextRequest } from "next/server";
import { perfilAtual } from "@/banco/sessao";

const TIPOS: Record<string, string> = { carro: "cars", moto: "motorcycles", caminhao: "trucks" };
const CODIGO = /^[\w-]{1,12}$/;

/** Repassa a busca FIPE e guarda a resposta por um dia: a API pública tem limite por endereço. */
export async function GET(request: NextRequest) {
  if (!(await perfilAtual())) return NextResponse.json({ erro: "Entre para buscar." }, { status: 401 });
  const q = request.nextUrl.searchParams;
  const partes = [q.get("marca"), q.get("modelo"), q.get("ano")].filter((p): p is string => !!p);
  const tipo = TIPOS[q.get("tipo") ?? ""];
  if (!tipo || partes.some((p) => !CODIGO.test(p))) {
    return NextResponse.json({ erro: "Busca inválida." }, { status: 400 });
  }
  const niveis = ["brands", "models", "years"];
  const caminho = [...partes.flatMap((p, i) => [niveis[i], p]), niveis[partes.length]].filter(Boolean).join("/");
  try {
    const r = await fetch(`https://fipe.parallelum.com.br/api/v2/${tipo}/${caminho}`, {
      next: { revalidate: 86_400 },
      signal: AbortSignal.timeout(8_000),
    });
    if (!r.ok) throw new Error(String(r.status));
    return NextResponse.json(await r.json());
  } catch {
    return NextResponse.json({ erro: "A busca FIPE não respondeu." }, { status: 502 });
  }
}
