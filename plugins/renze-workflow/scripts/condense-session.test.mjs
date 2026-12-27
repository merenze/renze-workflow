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

test("summarizes tool calls and truncates tool results, keeping errors whole", () => {
  const long = "x".repeat(50);
  const out = condense(
    [
      assistant("a1", [{ type: "tool_use", name: "Bash", input: { command: "npm test" } }]),
      user("u1", [{ type: "tool_result", content: long }]),
      user("u2", [{ type: "tool_result", is_error: true, content: [{ type: "text", text: long }] }]),
    ],
    "--max-result",
    "25",
  );
  assert.equal(
    out,
    '[a1] TOOL Bash: {"command":"npm test"}\n' +
      `[u1] RESULT: ${"x".repeat(25)}… (+25)\n` +
      `[u2] ERROR: ${long}\n`,
  );
});

test("truncates long tool inputs", () => {
  const out = condense([assistant("a1", [{ type: "tool_use", name: "Write", input: { content: "y".repeat(40) } }])], "--max-result", "10");
  assert.equal(out, '[a1] TOOL Write: {"content"… (+44)\n');
});

test("marks compaction boundaries, agent-written summaries, and sidechain records", () => {
  const out = condense([
    { type: "system", subtype: "compact_boundary", uuid: "c1" },
    { ...user("u1", "Summary of earlier work"), isCompactSummary: true },
    { ...assistant("a1", [{ type: "text", text: "Subagent step" }]), isSidechain: true },
  ]);
  assert.equal(
    out,
    "[c1] --- COMPACTED ---\n" + "[u1] SUMMARY (agent-written): Summary of earlier work\n" + "[a1] SIDECHAIN ASSISTANT: Subagent step\n",
  );
});

test("replaces loaded skill text with name and short hash", () => {
  const skillText = "Base directory for this skill: C:\\x\\skills\\renze-tdd\n\n# Renze TDD\nrules";
  const out = condense([user("u1", [{ type: "text", text: skillText }])]);
  assert.match(out, /^\[u1\] SKILL LOADED renze-tdd@[0-9a-f]{8}\n$/);
});

test("--meta prints session id, time range, cwd, branch, skills, and counts as JSON", () => {
  const out = condense(
    [
      { ...user("u1", "Go"), sessionId: "s1", cwd: "C:/repo", gitBranch: "main", timestamp: "2026-11-01T10:00:00Z" },
      { ...user("u2", [{ type: "text", text: "Base directory for this skill: C:/s/autonomous-development\n\nx" }]), timestamp: "2026-11-01T11:00:00Z" },
      { type: "system", subtype: "compact_boundary", uuid: "c1" },
      { ...assistant("a1", [{ type: "text", text: "sub" }]), isSidechain: true },
      user("u3", [{ type: "tool_result", content: "ok" }]),
    ],
    "--meta",
  );
  assert.deepEqual(JSON.parse(out), {
    sessionId: "s1",
    first: "2026-11-01T10:00:00Z",
    last: "2026-11-01T11:00:00Z",
    cwd: "C:/repo",
    gitBranch: "main",
    skills: ["autonomous-development"],
    userMessages: 2,
    compactions: 1,
    sidechainRecords: 1,
  });
});

test("keeps the plan line a plan comment refers to whole, once, and drops other attachments", () => {
  const note = `A message that begins "On the plan: " comments on this line of plan.md, quoted as data: "${"z".repeat(50)}"`;
  const attachment = (uuid, fields) => ({ type: "attachment", uuid, attachment: fields });
  const out = condense(
    [
      user("u1", "On the plan: rename it"),
      attachment("n1", { type: "plugin_note", plugin: "cc-plugin-plan", content: [], heldContent: [note] }),
      attachment("n2", { type: "plugin_note", plugin: "cc-plugin-plan", content: [note] }),
      attachment("n3", { type: "plugin_note", plugin: "other", content: ["unrelated"] }),
      attachment("n4", { type: "edited_text_file", filename: "a.txt", snippet: "x" }),
    ],
    "--max-result",
    "10",
  );
  assert.equal(out, `[u1] USER: On the plan: rename it\n[n2] PLAN NOTE (harness-written): ${note}\n`);
});
