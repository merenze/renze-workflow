import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HOOK = fileURLToPath(new URL("./block-human-git.mjs", import.meta.url));

function runHook(command) {
  return spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ tool_input: { command } }),
    encoding: "utf8",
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

test("blocks git merge", () => {
  assert.equal(runHook("git merge feature").status, 2);
});

test("blocks gh pr merge", () => {
  assert.equal(runHook("gh pr merge 12").status, 2);
});

test("blocks completing a PR with az repos", () => {
  assert.equal(runHook("az repos pr update --id 12 --status completed").status, 2);
});
