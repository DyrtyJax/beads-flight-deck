import { spawn, spawnSync } from "node:child_process";
import { resolve } from "node:path";

const workspace = process.argv[2] || process.env.BEADS_WORKSPACE;
if (!workspace) {
  console.error("Choose a Beads workspace: npm run dev -- /absolute/path (or set BEADS_WORKSPACE)");
  process.exit(1);
}
let syncing = false;
const sync = () => {
  if (syncing) return;
  syncing = true;
  spawnSync(process.execPath, [resolve("scripts/sync-beads.mjs"), workspace], {
    stdio: "inherit",
    env: process.env,
  });
  syncing = false;
};

sync();
const timer = setInterval(sync, 5000);
const server = spawn(resolve("node_modules/.bin/vinext"), ["dev"], {
  stdio: "inherit",
  env: { ...process.env, WRANGLER_LOG_PATH: ".wrangler/wrangler.log" },
});

const stop = (signal) => {
  clearInterval(timer);
  server.kill(signal);
};
process.on("SIGINT", () => stop("SIGINT"));
process.on("SIGTERM", () => stop("SIGTERM"));
server.on("exit", (code) => {
  clearInterval(timer);
  process.exit(code || 0);
});
