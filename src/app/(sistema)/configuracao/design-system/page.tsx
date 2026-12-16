import type { Metadata } from "next";
import { cookies } from "next/headers";
import { lerTema } from "@/componentes/tema";
import { Demonstracao } from "./demonstracao";

export const metadata: Metadata = { title: "Design System" };

/** Página interna: só administrador (o layout de /configuracao confere). Valores em reais são de exemplo. */
export default async function DesignSystem() {
  const tema = lerTema((await cookies()).get("tema")?.value);
  return <Demonstracao tema={tema} />;
}
