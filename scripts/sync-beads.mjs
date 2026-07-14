import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";

const workspace = process.argv[2] || process.env.BEADS_WORKSPACE;
if (!workspace) {
  throw new Error("Choose a Beads workspace: npm run sync:beads -- /absolute/path (or set BEADS_WORKSPACE)");
}

// This is the complete command allowlist for the connector. `bd list` reads
// the local Dolt-backed tracker; Flight Deck never runs a mutating or sync command.
const READ_COMMAND = ["list", "--all", "-n", "0", "--json"];

const raw = execFileSync("bd", READ_COMMAND, {
  cwd: workspace,
  encoding: "utf8",
  maxBuffer: 50 * 1024 * 1024,
});
const issues = JSON.parse(raw);
const normalizedIssues = issues.map((issue) => ({
  id: issue.id,
  title: issue.title,
  description: issue.description || "",
  notes: issue.notes || "",
  acceptanceCriteria: issue.acceptance_criteria || "",
  status: issue.status,
  priority: issue.priority,
  type: issue.issue_type,
  labels: issue.labels || [],
  createdAt: issue.created_at,
  updatedAt: issue.updated_at,
  closedAt: issue.closed_at || null,
  dependencies: (issue.dependencies || []).map((dependency) => ({
    from: dependency.depends_on_id,
    type: dependency.type,
  })),
}));

const idPrefixes = normalizedIssues.map((issue) => issue.id.match(/^([a-zA-Z0-9_]+)-/)?.[1]).filter(Boolean);
const prefix = idPrefixes.length && idPrefixes.every((value) => value === idPrefixes[0]) ? `${idPrefixes[0]}-` : "";
const target = resolve("app/beads-data.local.json");
const project = {
  name: process.env.BEADS_PROJECT_NAME || basename(resolve(workspace)),
  prefix,
  source: "local-dolt",
};
const previous = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : null;
const changed = !previous
  || JSON.stringify(previous.issues) !== JSON.stringify(normalizedIssues)
  || previous.project?.name !== project.name
  || previous.project?.prefix !== project.prefix;
const snapshot = changed
  ? { project: { ...project, generatedAt: new Date().toISOString() }, issues: normalizedIssues }
  : previous;
const next = `${JSON.stringify(snapshot)}\n`;
if (changed) writeFileSync(target, next);
console.log(`${changed ? "Refreshed read-only view:" : "Beads unchanged:"} ${normalizedIssues.length} beads and ${normalizedIssues.reduce((sum, issue) => sum + issue.dependencies.length, 0)} relationships`);
