// Prints a compact, line-per-event digest of a Claude Code session transcript (.jsonl).
// Read-only: writes to stdout only. Each line keeps the record uuid for tracing back.
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

const ROLES = { user: "USER", assistant: "ASSISTANT" };

const flag = process.argv.indexOf("--max-result");
const MAX_RESULT = flag > 0 ? Number(process.argv[flag + 1]) : 300;

function clip(text) {
  return text.length > MAX_RESULT ? `${text.slice(0, MAX_RESULT)}… (+${text.length - MAX_RESULT})` : text;
}

function resultText(content) {
  if (typeof content === "string") return content;
  return content.filter((part) => part.type === "text").map((part) => part.text).join("\n");
}

function partLine(part, role) {
  if (typeof part === "string" || part.type === "text") return `${role}: ${part.text ?? part}`;
  if (part.type === "tool_use") return `TOOL ${part.name}: ${clip(JSON.stringify(part.input))}`;
  if (part.type === "tool_result") {
    const text = resultText(part.content ?? "");
    return part.is_error ? `ERROR: ${text}` : `RESULT: ${clip(text)}`;
  }
  return null;
}

function linesFor(record) {
  const role = ROLES[record.type];
  if (!role || !record.message) return [];
  const content = record.message.content;
  const parts = typeof content === "string" ? [content] : content;
  return parts
    .map((part) => partLine(part, role))
    .filter(Boolean)
    .map((line) => `[${record.uuid}] ${line}`);
}

const input = createInterface({ input: createReadStream(process.argv[2]), crlfDelay: Infinity });
for await (const raw of input) {
  if (!raw.trim()) continue;
  for (const line of linesFor(JSON.parse(raw))) process.stdout.write(line + "\n");
}
