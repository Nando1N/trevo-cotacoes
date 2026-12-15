import { spawnSync } from "node:child_process";

const r = spawnSync("npx vitest run", { shell: true, stdio: "inherit", env: { ...process.env, COM_BANCO: "1" } });
process.exit(r.status ?? 1);
