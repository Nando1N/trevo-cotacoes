import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Renova a sessão e manda para o login quem não entrou. A permissão de verdade está no banco. */
export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const banco = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (novos, cabecalhos) => {
          for (const { name, value } of novos) request.cookies.set(name, value);
          resposta = NextResponse.next({ request });
          for (const { name, value, options } of novos) resposta.cookies.set(name, value, options);
          for (const [nome, valor] of Object.entries(cabecalhos ?? {})) resposta.headers.set(nome, valor);
        },
      },
    },
  );
  const { data } = await banco.auth.getClaims();
  if (!data && request.nextUrl.pathname !== "/entrar") {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }
  return resposta;
}

export const config = {
  // A proposta (/p) é pública e não passa por aqui.
  matcher: ["/((?!p/|_next/|icon|marca/|opengraph-image|robots.txt).*)"],
};
