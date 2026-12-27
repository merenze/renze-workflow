// Prints a compact, line-per-event digest of a Claude Code session transcript (.jsonl).
// Read-only: writes to stdout only. Each line keeps the record uuid for tracing back.
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

const ROLES = { user: "USER", assistant: "ASSISTANT" };

// Its notes quote the plan line that an "On the plan:" message comments on.
const PLAN_PLUGIN = "cc-plugin-plan";

const flag = process.argv.indexOf("--max-result");
const MAX_RESULT = flag > 0 ? Number(process.argv[flag + 1]) : 300;

function clip(text) {
  return text.length > MAX_RESULT ? `${text.slice(0, MAX_RESULT)}… (+${text.length - MAX_RESULT})` : text;
}

function resultText(content) {
  if (typeof content === "string") return content;
  return content.filter((part) => part.type === "text").map((part) => part.text).join("\n");
}

const SKILL_BASE = /^Base directory for this skill: .*[\\/]([^\\/\n]+)\n/;

function textLine(text, role) {
  const skill = text.match(SKILL_BASE);
  if (!skill) return `${role}: ${text}`;
  return `SKILL LOADED ${skill[1]}@${createHash("sha256").update(text).digest("hex").slice(0, 8)}`;
}

function partLine(part, role) {
  if (typeof part === "string") return textLine(part, role);
  if (part.type === "text") return textLine(part.text, role);
  if (part.type === "tool_use") return `TOOL ${part.name}: ${clip(JSON.stringify(part.input))}`;
  if (part.type === "tool_result") {
    const text = resultText(part.content ?? "");
    return part.is_error ? `ERROR: ${text}` : `RESULT: ${clip(text)}`;
  }
  return null;
}

function roleOf(record) {
  if (record.isCompactSummary) return "SUMMARY (agent-written)";
  const role = ROLES[record.type];
  return role && record.isSidechain ? `SIDECHAIN ${role}` : role;
}

function planNotes(record) {
  const { type, plugin, content } = record.attachment ?? {};
  return type === "plugin_note" && plugin === PLAN_PLUGIN ? content : [];
}

function linesFor(record) {
  if (record.subtype === "compact_boundary") return [`[${record.uuid}] --- COMPACTED ---`];
  if (record.type === "attachment") return planNotes(record).map((note) => `[${record.uuid}] PLAN NOTE (harness-written): ${note}`);
  const role = roleOf(record);
  if (!role || !record.message) return [];
  const content = record.message.content;
  const parts = typeof content === "string" ? [content] : content;
  return parts
    .map((part) => partLine(part, role))
    .filter(Boolean)
    .map((line) => `[${record.uuid}] ${line}`);
}

function newMeta() {
  return { sessionId: null, first: null, last: null, cwd: null, gitBranch: null, skills: [], userMessages: 0, compactions: 0, sidechainRecords: 0 };
}

function isTypedByUser(record) {
  if (record.type !== "user" || !record.message) return false;
  const content = record.message.content;
  return typeof content === "string" || content.some((part) => part.type === "text");
}

function addToMeta(meta, record) {
  meta.sessionId ??= record.sessionId ?? null;
  meta.cwd ??= record.cwd ?? null;
  meta.gitBranch ??= record.gitBranch ?? null;
  if (record.timestamp) {
    if (!meta.first || record.timestamp < meta.first) meta.first = record.timestamp;
    if (!meta.last || record.timestamp > meta.last) meta.last = record.timestamp;
  }
  if (record.subtype === "compact_boundary") meta.compactions++;
  if (record.isSidechain) meta.sidechainRecords++;
  else if (isTypedByUser(record)) meta.userMessages++;
  for (const line of linesFor(record)) {
    const skill = line.match(/SKILL LOADED ([^@]+)@/);
    if (skill && !meta.skills.includes(skill[1])) meta.skills.push(skill[1]);
  }
}

const meta = process.argv.includes("--meta") ? newMeta() : null;
const input = createInterface({ input: createReadStream(process.argv[2]), crlfDelay: Infinity });
for await (const raw of input) {
  if (!raw.trim()) continue;
  const record = JSON.parse(raw);
  if (meta) addToMeta(meta, record);
  else for (const line of linesFor(record)) process.stdout.write(line + "\n");
}
if (meta) process.stdout.write(JSON.stringify(meta) + "\n");
