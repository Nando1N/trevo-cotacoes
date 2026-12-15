import { defineConfig } from "playwright/test";

process.loadEnvFile?.(".env.local");

/** Precisa do banco local carregado (npm run banco, npm run carga). O app sobe sozinho se não estiver no ar. */
export default defineConfig({
  testDir: "telas",
  outputDir: "test-results/telas",
  workers: 1,
  timeout: 60_000,
  use: {
    baseURL: process.env.URL_DO_APP ?? "http://localhost:4350",
    channel: "chrome",
    locale: "pt-BR",
    trace: "retain-on-failure",
  },
  webServer: process.env.URL_DO_APP
    ? undefined
    : { command: "npm run dev", url: "http://localhost:4350/entrar", reuseExistingServer: true },
});
