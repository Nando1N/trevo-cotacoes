import type { Metadata, Viewport } from "next";
import { Overpass } from "next/font/google";
import "./globals.css";

// Overpass descende da letra das placas de estrada.
const overpass = Overpass({ subsets: ["latin"], variable: "--letra" });

export const metadata: Metadata = {
  title: { default: "Trevo Proteção Veicular", template: "%s · Trevo" },
  description: "Cotação e proposta de proteção veicular",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#00694B" };

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={overpass.variable}>
      <body>{children}</body>
    </html>
  );
}
