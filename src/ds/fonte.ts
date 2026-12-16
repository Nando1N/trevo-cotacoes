import { Inter } from "next/font/google";

/** Inter, a letra da marca. Expõe --font-inter, que o token --font-sans usa primeiro. */
export const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
