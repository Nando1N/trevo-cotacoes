import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Trevo Proteção Veicular",
  description: "Cotação e proposta de proteção veicular",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
