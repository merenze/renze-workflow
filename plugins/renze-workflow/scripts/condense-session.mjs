// Prints a compact, line-per-event digest of a Claude Code session transcript (.jsonl).
// Read-only: writes to stdout only. Each line keeps the record uuid for tracing back.
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

const ROLES = { user: "USER", assistant: "ASSISTANT" };

function textOf(content) {
  if (typeof content === "string") return [content];
  return content.filter((part) => part.type === "text").map((part) => part.text);
}

function linesFor(record) {
  const role = ROLES[record.type];
  if (!role || !record.message) return [];
  return textOf(record.message.content).map((text) => `[${record.uuid}] ${role}: ${text}`);
}

const input = createInterface({ input: createReadStream(process.argv[2]), crlfDelay: Infinity });
for await (const raw of input) {
  if (!raw.trim()) continue;
  for (const line of linesFor(JSON.parse(raw))) process.stdout.write(line + "\n");
}
