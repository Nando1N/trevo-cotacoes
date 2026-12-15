import type { NextConfig } from "next";

const CABECALHOS = {
  // Ninguém coloca o sistema dentro de outra página para roubar clique ou formulário.
  "Content-Security-Policy": "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

const nextConfig: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  headers: async () => [
    { source: "/:caminho*", headers: Object.entries(CABECALHOS).map(([key, value]) => ({ key, value })) },
    // O endereço da proposta é a chave dela.
    { source: "/p/:token", headers: [{ key: "Referrer-Policy", value: "no-referrer" }] },
  ],
};

export default nextConfig;
