import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// "npm test" não depende de nada. "npm run test:banco" precisa do Supabase local carregado.
const comBanco = process.env.COM_BANCO === "1";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: comBanco
    ? { include: ["src/**/*.banco.test.ts"] }
    : { include: ["src/**/*.test.ts"], exclude: ["src/**/*.banco.test.ts"] },
});
