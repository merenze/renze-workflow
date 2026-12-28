import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

const GIT = String.raw`\bgit\b(?:\s+-[Cc]\s+(?:"[^"]*"|'[^']*'|\S+)|\s+-\S+)*\s+`;
const FORCE = String.raw`.*(?:\s(?:-f|--force(?:-with-lease)?(?:=\S*)?)(?=\s|$)|\s\+\S)`;
const FORCE_PUSH = "force push";
const MERGE = "git merge";
const HUMAN_OWNED = [
  { pattern: new RegExp(GIT + String.raw`push(?![\w-])` + FORCE), action: FORCE_PUSH },
  { pattern: new RegExp(GIT + String.raw`merge(?![\w-])`), action: MERGE },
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

// A merge lands on whichever branch is checked out, which the command text does not
// name. These find that branch so only merges into a protected branch are blocked.
const GIT_DIR_OPTION = /\bgit\b(?:\s+-\S+)*\s+-[Cc]\s+(?:"([^"]*)"|'([^']*)'|(\S+))/;
const DIRECTORY_CHANGE = /(?:^|[;&|\n])\s*(?:cd|pushd|chdir|Set-Location|Push-Location)\s/i;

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

function mergeTargetDirectory(command, cwd) {
  const match = GIT_DIR_OPTION.exec(command);
  const option = match && (match[1] ?? match[2] ?? match[3]);
  if (!option) return cwd;
  return isAbsolute(option) ? option : cwd && resolve(cwd, option);
}

function currentBranch(directory) {
  if (!directory) return null;
  const { status, stdout } = spawnSync(
    "git",
    ["-C", directory, "symbolic-ref", "--quiet", "--short", "HEAD"],
    { encoding: "utf8" },
  );
  if (status !== 0) return null;
  return stdout.trim() || null;
}

// Blocks only a merge that lands on a protected branch. Merging into a QA or
// development branch is ordinary agent work. When the landing branch cannot be
// established - a detached HEAD, no working directory, or a directory change the
// command text hides - the merge is blocked rather than guessed at.
function reasonToBlockMerge(command, cwd) {
  if (DIRECTORY_CHANGE.test(command)) {
    return `${MERGE}: the command changes directory, so the branch it would merge into could not be determined.`;
  }

  const branch = currentBranch(mergeTargetDirectory(command, cwd));
  if (!branch) {
    return `${MERGE}: the branch it would merge into could not be determined.`;
  }

  return isProtected(branch) ? `merging into protected branch ${branch} belongs to the developer.` : null;
}

function reasonToBlock(command, cwd) {
  const leasedBranch = LEASED_PUSH.exec(command.trim())?.groups.branch;
  if (leasedBranch) {
    return isProtected(leasedBranch)
      ? `force push to protected branch ${leasedBranch} belongs to the developer.`
      : null;
  }

  const action = HUMAN_OWNED.find(({ pattern }) => pattern.test(command))?.action;
  if (!action) return null;
  if (action === MERGE) return reasonToBlockMerge(command, cwd);

  const reason = `${action} belongs to the developer.`;
  return action === FORCE_PUSH
    ? `${reason} To publish a rebase of your own working branch, run exactly: ${LEASED_PUSH_FORM}`
    : reason;
}

const input = JSON.parse(readFileSync(0, "utf8"));
const reason = reasonToBlock(input.tool_input?.command ?? "", input.cwd);

if (reason) {
  process.stderr.write(`Blocked: ${reason}\n`);
  process.exit(2);
}
