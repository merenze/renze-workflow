import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const HOOK = fileURLToPath(new URL("./block-human-git.mjs", import.meta.url));

const TROUBLESHOOTER = "some-plugin:fixer";
const ALLOWED_REMOTE = "dev.azure.com/Allowed-Org";
const GRANT_ENV = {
  ...process.env,
  RENZE_PUSH_GRANTED_AGENTS: `other:agent, ${TROUBLESHOOTER}`,
  RENZE_PUSH_ALLOWED_REMOTES: `example.com/other, ${ALLOWED_REMOTE}`,
};

function runHook(command, agentType, cwd) {
  return spawnSync(process.execPath, [HOOK], {
    env: GRANT_ENV,
    input: JSON.stringify({ tool_input: { command }, agent_type: agentType, cwd }),
    encoding: "utf8",
  });
}

function repoWithOrigin(url) {
  const dir = mkdtempSync(join(tmpdir(), "renze-hook-"));
  spawnSync("git", ["init", "-q", dir]);
  spawnSync("git", ["-C", dir, "remote", "add", "origin", url]);
  return dir;
}

test("allows git push when origin matches RENZE_PUSH_ALLOWED_REMOTES", () => {
  const repo = repoWithOrigin(`https://${ALLOWED_REMOTE}/Project/_git/app`);
  assert.equal(runHook("git push origin feature/x", undefined, repo).status, 0);
});

test("blocks force push when origin matches RENZE_PUSH_ALLOWED_REMOTES", () => {
  const repo = repoWithOrigin(`https://${ALLOWED_REMOTE}/Project/_git/app`);
  assert.equal(runHook("git push --force-with-lease origin feature/x", undefined, repo).status, 2);
});

test("blocks git push when origin matches no allowed remote", () => {
  const repo = repoWithOrigin("https://github.com/someone/app.git");
  assert.equal(runHook("git push origin feature/x", undefined, repo).status, 2);
});

test("allows git commit", () => {
  assert.equal(runHook('git commit -m "feat(api): add thing"').status, 0);
});

test("blocks git push", () => {
  assert.equal(runHook("git push origin main").status, 2);
});

test("blocks git merge", () => {
  assert.equal(runHook("git merge feature").status, 2);
});

test("allows git push for an agent in RENZE_PUSH_GRANTED_AGENTS", () => {
  assert.equal(runHook("git push origin bugfix/build", TROUBLESHOOTER).status, 0);
});

test("blocks git push for agents not in RENZE_PUSH_GRANTED_AGENTS", () => {
  assert.equal(runHook("git push origin bugfix/build", "Explore").status, 2);
});

test("blocks force push for a granted agent", () => {
  assert.equal(runHook("git push --force origin bugfix/build", TROUBLESHOOTER).status, 2);
});

test("blocks git merge for a granted agent", () => {
  assert.equal(runHook("git merge feature", TROUBLESHOOTER).status, 2);
});
