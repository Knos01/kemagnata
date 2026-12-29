// Start the built app on a fresh local database with invented places and fixed test secrets.
import { execFileSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";

const [port, state] = process.argv.slice(2);
const wrangler = "node_modules/wrangler/bin/wrangler.js";
const d1 = (...args) =>
  execFileSync(process.execPath, [wrangler, "d1", ...args, "--local", "--persist-to", state], {
    stdio: "inherit",
    env: { ...process.env, CI: "1" },
  });

rmSync(state, { recursive: true, force: true });
d1("migrations", "apply", "DB");
d1("execute", "DB", "--file", "scripts/seed.sql");

const server = spawn(
  process.execPath,
  [wrangler, "dev", "--port", port, "--persist-to", state, "--env-file", "tests/e2e/test.vars"],
  { stdio: "inherit" },
);
for (const signal of ["SIGTERM", "SIGINT"]) process.on(signal, () => server.kill());
server.on("exit", (code) => process.exit(code ?? 0));
