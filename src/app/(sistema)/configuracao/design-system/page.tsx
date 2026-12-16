import type { Metadata } from "next";
import { cookies } from "next/headers";
import { lerTema } from "@/componentes/tema";
import { inter } from "@/ds/fonte";
import "@/estilos/tokens.css";
import "@/ds/ds.css";
import { Demonstracao } from "./demonstracao";

export const metadata: Metadata = { title: "Design System" };

/** Página interna: só administrador (o layout de /configuracao confere). Valores em reais são de exemplo. */
export default async function DesignSystem() {
  const tema = lerTema((await cookies()).get("tema")?.value);
  return (
    <div className={inter.variable}>
      <Demonstracao tema={tema} />
    </div>
  );
}
