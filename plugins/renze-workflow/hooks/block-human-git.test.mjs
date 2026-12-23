import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HOOK = fileURLToPath(new URL("./block-human-git.mjs", import.meta.url));

function runHook(command, protectedBranches = "") {
  return spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ tool_input: { command } }),
    encoding: "utf8",
    env: { ...process.env, RENZE_PROTECTED_BRANCHES: protectedBranches },
  });
}

test("allows git commit", () => {
  assert.equal(runHook('git commit -m "feat(api): add thing"').status, 0);
});

test("allows plain git push", () => {
  assert.equal(runHook("git push origin feature/x").status, 0);
});

for (const command of [
  "git push --force origin feature/x",
  "git push -f origin feature/x",
  "git push --force-with-lease origin feature/x",
  "git push origin +feature/x",
]) {
  test(`blocks force push: ${command}`, () => {
    assert.equal(runHook(command).status, 2);
  });
}

const SHA = "0123456789abcdef0123456789abcdef01234567";

for (const command of [
  `git push --force-with-lease=feature/x:${SHA} origin feature/x`,
  `git -C ../jconomy push --force-with-lease=feature/x:${SHA} origin feature/x`,
  `git -C "C:\\my repos\\jconomy" push --force-with-lease=feature/x:${SHA} origin feature/x`,
]) {
  test(`allows a leased force push: ${command}`, () => {
    assert.equal(runHook(command).status, 0);
  });
}

for (const command of [
  "git push --force-with-lease=feature/x origin feature/x",
  "git push --force-with-lease=feature/x:0123456 origin feature/x",
  `git push --force-with-lease=feature/x:${SHA} origin feature/y`,
  `git push --force-with-lease=feature/x:${SHA} origin feature/x feature/y`,
  `git push --force-with-lease=feature/x:${SHA} origin +feature/x`,
  `git push --force --force-with-lease=feature/x:${SHA} origin feature/x`,
  `git push --force-with-lease=feature/x:${SHA} origin feature/x && git push -f origin main`,
  `git push --force-with-lease=feature/x:${SHA} origin feature/x\ngit push -f origin main`,
  `git push --force-with-lease=HEAD:${SHA} origin HEAD`,
  'git -C "C:\\my repos\\jconomy" push --force origin feature/x',
]) {
  test(`blocks a force push outside the leased form: ${command}`, () => {
    const { status, stderr } = runHook(command);
    assert.equal(status, 2);
    assert.match(stderr, /--force-with-lease=<branch>:<full sha> origin <branch>/);
  });
}

for (const branch of [
  "main",
  "master",
  "trunk",
  "develop",
  "release/1.0",
  "refs/heads/main",
  "heads/main",
]) {
  test(`blocks a leased force push to protected branch ${branch}`, () => {
    const { status, stderr } = runHook(
      `git push --force-with-lease=${branch}:${SHA} origin ${branch}`,
    );
    assert.equal(status, 2);
    assert.match(stderr, /protected/);
  });
}

for (const [branch, status] of [
  ["proposal/account-isolation", 2],
  ["staging", 2],
  ["main", 2],
  ["feature/x", 0],
]) {
  test(`with configured protected branches, a leased force push to ${branch} exits ${status}`, () => {
    const result = runHook(
      `git push --force-with-lease=${branch}:${SHA} origin ${branch}`,
      "proposal/*, staging,",
    );
    assert.equal(result.status, status);
  });
}

test("blocks git merge", () => {
  assert.equal(runHook("git merge feature").status, 2);
});

test("blocks gh pr merge", () => {
  assert.equal(runHook("gh pr merge 12").status, 2);
});

test("blocks completing a PR with az repos", () => {
  assert.equal(runHook("az repos pr update --id 12 --status completed").status, 2);
});
