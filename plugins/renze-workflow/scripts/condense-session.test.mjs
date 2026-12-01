import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("./condense-session.mjs", import.meta.url));

function condense(records, ...args) {
  const file = join(mkdtempSync(join(tmpdir(), "condense-")), "s.jsonl");
  writeFileSync(file, records.map((r) => JSON.stringify(r)).join("\n") + "\n");
  const run = spawnSync(process.execPath, [SCRIPT, file, ...args], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return run.stdout;
}

const user = (uuid, content) => ({ type: "user", uuid, timestamp: "2026-11-01T10:00:00Z", message: { role: "user", content } });
const assistant = (uuid, content) => ({ type: "assistant", uuid, timestamp: "2026-11-01T10:00:01Z", message: { role: "assistant", content } });

test("emits user and assistant text with uuid, drops other records", () => {
  const out = condense([
    { type: "file-history-snapshot", snapshot: {} },
    user("u1", "Add the endpoint"),
    assistant("a1", [{ type: "text", text: "Writing the test." }]),
  ]);
  assert.equal(out, "[u1] USER: Add the endpoint\n[a1] ASSISTANT: Writing the test.\n");
});
