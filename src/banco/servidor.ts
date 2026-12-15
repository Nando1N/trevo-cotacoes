import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "./tipos";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

/** Age com a permissão de quem está logado. É o cliente de quase tudo. */
export async function bancoDoUsuario() {
  const potes = await cookies();
  return createServerClient<Database>(url, chavePublica, {
    cookies: {
      getAll: () => potes.getAll(),
      setAll: (novos) => {
        try {
          for (const { name, value, options } of novos) potes.set(name, value, options);
        } catch {
          // Página só lê cookie. Quem renova a sessão é o proxy.ts.
        }
      },
    },
  });
}

/** Sem sessão, para a proposta pública. */
export const bancoPublico = () =>
  createClient<Database>(url, chavePublica, { auth: { persistSession: false } });

/** Passa por cima das permissões. Só para gravar cotação calculada e criar usuário, depois de conferir quem pede. */
export const bancoDoServidor = () =>
  createClient<Database>(url, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
