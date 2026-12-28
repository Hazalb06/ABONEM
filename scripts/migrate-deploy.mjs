import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { runWithRetry } from "./migrate-retry.mjs";

const prismaCli = createRequire(import.meta.url).resolve(
  "prisma/build/index.js",
);

function migrate() {
  return new Promise((resolve) => {
    let output = "";
    const child = spawn(process.execPath, [prismaCli, "migrate", "deploy"], {
      stdio: ["ignore", "pipe", "pipe"],
    });
    child.stdout.on("data", (chunk) => {
      output += chunk;
      process.stdout.write(chunk);
    });
    child.stderr.on("data", (chunk) => {
      output += chunk;
      process.stderr.write(chunk);
    });
    child.on("error", () => resolve({ ok: false, output }));
    child.on("close", (code) => resolve({ ok: code === 0, output }));
  });
}

const ok = await runWithRetry({ run: migrate });
process.exit(ok ? 0 : 1);
