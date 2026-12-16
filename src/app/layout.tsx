import type { Metadata, Viewport } from "next";
import { inter } from "@/ds/fonte";
import "@/estilos/tokens.css";
import "@/ds/ds.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Trevo Proteção Veicular", template: "%s · Trevo" },
  description: "Cotação e proposta de proteção veicular",
  robots: { index: false, follow: false },
};

// A barra do navegador no celular acompanha o fundo da tela em cada tema.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F7F5" },
    { media: "(prefers-color-scheme: dark)", color: "#101714" },
  ],
  viewportFit: "cover",
};

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
