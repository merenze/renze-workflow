import { readFileSync } from "node:fs";

const GIT = String.raw`\bgit\b(?:\s+-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|\s+-\S+)*\s+`;
const FORCE = String.raw`.*(?:\s(?:-f|--force(?:-with-lease)?(?:=\S*)?)(?=\s|$)|\s\+\S)`;
const FORCE_PUSH = "force push";
const HUMAN_OWNED = [
  { pattern: new RegExp(GIT + String.raw`push(?![\w-])` + FORCE), action: FORCE_PUSH },
  { pattern: new RegExp(GIT + String.raw`merge(?![\w-])`), action: "git merge" },
  { pattern: /\bgh\s+pr\s+merge\b/, action: "gh pr merge" },
  { pattern: /\baz\s+repos\s+pr\s+update\b.*--status\s+completed\b/, action: "completing a PR" },
];

// Matches the whole command, so nothing can be chained to an allowed push.
const LEASED_PUSH =
  /^git(?: -C (?:"[^"$`]*"|'[^']*'|[\w.~:/\\-]+))? push --force-with-lease=(?!HEAD:)(?<branch>\w[\w./-]*):[0-9a-f]{40} origin \k<branch>$/;
const LEASED_PUSH_FORM = "git push --force-with-lease=<branch>:<full sha> origin <branch>";
const PROTECTED_BRANCHES = [
  "main",
  "master",
  "trunk",
  "develop",
  "release/*",
  ...configuredPatterns(process.env.RENZE_PROTECTED_BRANCHES),
];

function configuredPatterns(value = "") {
  return value
    .split(",")
    .map((pattern) => pattern.trim())
    .filter(Boolean);
}

function isProtected(branch) {
  const name = branch.replace(/^(?:refs\/)?heads\//, "");
  return PROTECTED_BRANCHES.some((pattern) =>
    pattern.endsWith("*") ? name.startsWith(pattern.slice(0, -1)) : name === pattern,
  );
}

function reasonToBlock(command) {
  const leasedBranch = LEASED_PUSH.exec(command.trim())?.groups.branch;
  if (leasedBranch) {
    return isProtected(leasedBranch)
      ? `force push to protected branch ${leasedBranch} belongs to the developer.`
      : null;
  }

  const action = HUMAN_OWNED.find(({ pattern }) => pattern.test(command))?.action;
  if (!action) return null;

  const reason = `${action} belongs to the developer.`;
  return action === FORCE_PUSH
    ? `${reason} To publish a rebase of your own working branch, run exactly: ${LEASED_PUSH_FORM}`
    : reason;
}

const input = JSON.parse(readFileSync(0, "utf8"));
const reason = reasonToBlock(input.tool_input?.command ?? "");

if (reason) {
  process.stderr.write(`Blocked: ${reason}\n`);
  process.exit(2);
}
