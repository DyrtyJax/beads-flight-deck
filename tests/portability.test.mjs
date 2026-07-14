import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import test from "node:test";

const root = resolve(import.meta.dirname, "..");
const sourceFiles = ["README.md", "package.json", "vite.config.ts"];
const walk = (directory) => {
  for (const entry of readdirSync(resolve(root, directory), { withFileTypes: true })) {
    const relative = join(directory, entry.name);
    if (entry.isDirectory()) walk(relative);
    else if ([".ts", ".tsx", ".mjs", ".css", ".json"].includes(extname(entry.name)) && entry.name !== "beads-data.local.json") sourceFiles.push(relative);
  }
};
walk("app");
walk("scripts");

test("published source has no original-workspace identity", () => {
  const privateMarkers = [["on", "call"].join(""), ["jackson", "cantrell"].join("")];
  for (const file of sourceFiles) {
    const content = readFileSync(resolve(root, file), "utf8").toLowerCase();
    for (const marker of privateMarkers) assert.equal(content.includes(marker), false, `${file} contains a private workspace marker`);
  }
});

test("the Beads connector is read-only and its projection is ignored", () => {
  const connector = readFileSync(resolve(root, "scripts/sync-beads.mjs"), "utf8");
  assert.match(connector, /const READ_COMMAND = \["list", "--all", "-n", "0", "--json"\]/);
  assert.equal((connector.match(/execFileSync\(/g) || []).length, 1);
  assert.match(connector, /execFileSync\("bd", READ_COMMAND,/);
  assert.match(readFileSync(resolve(root, ".gitignore"), "utf8"), /\/app\/beads-data\.local\.json/);
});
