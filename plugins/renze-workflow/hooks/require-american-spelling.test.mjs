import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HOOK = fileURLToPath(new URL("./require-american-spelling.mjs", import.meta.url));

function runHook(toolInput, toolName = "Write", env = {}) {
  return spawnSync(process.execPath, [HOOK], {
    input: JSON.stringify({ tool_name: toolName, tool_input: toolInput }),
    encoding: "utf8",
    env: { ...process.env, RENZE_ALLOW_BRITISH_SPELLING: "", ...env },
  });
}

test("allows American spelling", () => {
  const { status } = runHook({ file_path: "README.md", content: "See the license and the color." });
  assert.equal(status, 0);
});

test("blocks licence, naming the American spelling", () => {
  const { status, stderr } = runHook({
    file_path: "README.md",
    content: "Released under the MIT licence.",
  });
  assert.equal(status, 2);
  assert.match(stderr, /licence/);
  assert.match(stderr, /license/);
});

for (const [written, american] of [
  ["colour", "color"],
  ["behaviour", "behavior"],
  ["organise", "organize"],
  ["organisation", "organization"],
  ["analyse", "analyze"],
  ["centre", "center"],
  ["catalogue", "catalog"],
  ["cancelled", "canceled"],
  ["defence", "defense"],
  ["initialise", "initialize"],
  ["serialised", "serialized"],
  ["whilst", "while"],
]) {
  test(`blocks ${written}`, () => {
    const { status, stderr } = runHook({ file_path: "notes.md", content: `A ${written} here.` });
    assert.equal(status, 2, american);
    assert.match(stderr, new RegExp(written, "i"));
  });
}

test("matches whole words only", () => {
  assert.equal(runHook({ file_path: "a.md", content: "licenced-ish here" }).status, 2);
  assert.equal(runHook({ file_path: "a.md", content: "The concentre of mass." }).status, 0);
});

test("is case insensitive but reports the text as written", () => {
  const { status, stderr } = runHook({ file_path: "a.md", content: "Licence terms" });
  assert.equal(status, 2);
  assert.match(stderr, /Licence/);
});

test("checks an Edit's new text, not its old text", () => {
  assert.equal(
    runHook({ file_path: "a.md", old_string: "licence", new_string: "license" }, "Edit").status,
    0,
  );
  assert.equal(
    runHook({ file_path: "a.md", old_string: "license", new_string: "licence" }, "Edit").status,
    2,
  );
});

test("checks a notebook edit's new source", () => {
  assert.equal(
    runHook({ notebook_path: "a.ipynb", new_source: "# colour map" }, "NotebookEdit").status,
    2,
  );
});

test("checks the file path as well as the content", () => {
  assert.equal(runHook({ file_path: "docs/licence.md", content: "fine" }).status, 2);
});

test("reports every distinct offender once", () => {
  const { stderr } = runHook({
    file_path: "a.md",
    content: "colour colour and a licence",
  });
  assert.equal(stderr.match(/colour/gi).length, 1);
  assert.match(stderr, /licence/i);
});

test("can be bypassed for a quoted third-party name", () => {
  assert.equal(
    runHook({ file_path: "a.md", content: "the Licence Agreement" }, "Write", {
      RENZE_ALLOW_BRITISH_SPELLING: "1",
    }).status,
    0,
  );
});

test("ignores tools it does not check", () => {
  assert.equal(runHook({ command: "grep licence ." }, "Bash").status, 0);
});
