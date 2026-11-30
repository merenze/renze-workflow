import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const GIT = String.raw`\bgit\b(?:\s+-[Cc]\s+\S+|\s+-\S+)*\s+`;
const HUMAN_OWNED = [
  { pattern: new RegExp(GIT + String.raw`push(?![\w-])`), action: "git push" },
  { pattern: new RegExp(GIT + String.raw`merge(?![\w-])`), action: "git merge" },
  { pattern: /\bgh\s+pr\s+merge\b/, action: "gh pr merge" },
  { pattern: /\baz\s+repos\s+pr\s+update\b.*--status\s+completed\b/, action: "completing a PR" },
];

// Subagent types allowed a plain push, set by the developer in settings.json `env`.
// Force push stays blocked for them.
const PUSH_GRANTED_AGENTS = envList("RENZE_PUSH_GRANTED_AGENTS");
// Remote URL fragments where anyone may run a plain push, set by the developer in settings.json `env`.
const PUSH_ALLOWED_REMOTES = envList("RENZE_PUSH_ALLOWED_REMOTES");
const FORCE = /\s(?:-f|--force(?:-with-lease)?(?:=\S*)?)(?=\s|$)|\s\+\S/;

function envList(name) {
  return (process.env[name] ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function originUrl(cwd) {
  const result = spawnSync("git", ["remote", "get-url", "origin"], { cwd, encoding: "utf8" });
  return result.status === 0 ? result.stdout.trim() : "";
}

function isGrantedPush(action, command, input) {
  if (action !== "git push" || FORCE.test(command)) return false;
  if (PUSH_GRANTED_AGENTS.includes(input.agent_type)) return true;
  if (PUSH_ALLOWED_REMOTES.length === 0) return false;
  const origin = originUrl(input.cwd);
  return PUSH_ALLOWED_REMOTES.some((remote) => origin.includes(remote));
}

const input = JSON.parse(readFileSync(0, "utf8"));
const command = input.tool_input?.command ?? "";
const blocked = HUMAN_OWNED.find(
  ({ pattern, action }) => pattern.test(command) && !isGrantedPush(action, command, input),
);

if (blocked) {
  process.stderr.write(
    `Blocked: ${blocked.action} belongs to the developer. Commit approved work locally and stop.\n`,
  );
  process.exit(2);
}
