import { readFileSync } from "node:fs";

// The text an edit introduces, by tool. Only new text is checked: an edit that
// replaces a British spelling must not be blocked by the word it removes.
const NEW_TEXT = {
  Write: (input) => [input.file_path, input.content],
  Edit: (input) => [input.file_path, input.new_string],
  NotebookEdit: (input) => [input.notebook_path, input.new_source],
};

// British spellings that keep appearing in my documents, with the American form
// to use instead. The suffix group keeps one entry covering a word's whole
// family, so "organise", "organised", and "organisation" are all one rule.
const SPELLINGS = [
  [String.raw`licen(c)e(s|d)?`, "license"],
  [String.raw`colour(s|ed|ing|ful|less)?`, "color"],
  [String.raw`behaviour(s|al|ally)?`, "behavior"],
  [String.raw`flavour(s|ed|ing)?`, "flavor"],
  [String.raw`honour(s|ed|ing|able)?`, "honor"],
  [String.raw`labour(s|ed|ing)?`, "labor"],
  [String.raw`neighbour(s|ing|hood|hoods)?`, "neighbor"],
  [String.raw`favourite(s|d)?`, "favorite"],
  [String.raw`defence(s|less)?`, "defense"],
  [String.raw`offence(s)?`, "offense"],
  [String.raw`centre(s|d)?`, "center"],
  [String.raw`metre(s)?`, "meter"],
  [String.raw`catalogue(s|d)?`, "catalog"],
  [String.raw`dialogue(s)?`, "dialog"],
  [String.raw`programme(s|d)?`, "program"],
  [String.raw`grey(s|ed|ish)?`, "gray"],
  [String.raw`cancell(ed|ing)`, "canceled"],
  [String.raw`labelled`, "labeled"],
  [String.raw`modelled`, "modeled"],
  [String.raw`travelled`, "traveled"],
  [String.raw`whilst`, "while"],
  [String.raw`enquir(e|es|ed|y|ies)`, "inquire"],
  [String.raw`fulfil(s|ment)?`, "fulfill"],
  [String.raw`analys(e|es|ed|ing|er|ers|is)`, "analyze"],
  [String.raw`paralys(e|es|ed|ing)`, "paralyze"],
  // -ise and -isation verbs: one rule each, so a real word such as "wise" or
  // "precise" is never caught by a blanket suffix match.
  ...[
    "apolog",
    "author",
    "central",
    "custom",
    "general",
    "initial",
    "local",
    "normal",
    "optim",
    "organ",
    "priorit",
    "random",
    "recogn",
    "serial",
    "special",
    "standard",
    "summar",
    "synchron",
    "util",
    "visual",
  ].map((stem) => [`${stem}is(e|es|ed|ing|ation|ations)`, `${stem}ize`]),
];

const RULES = SPELLINGS.map(([pattern, american]) => ({
  pattern: new RegExp(String.raw`\b${pattern}\b`, "gi"),
  american,
}));

function offenders(texts) {
  const found = new Map();
  for (const text of texts.filter((value) => typeof value === "string")) {
    for (const { pattern, american } of RULES) {
      for (const [written] of text.matchAll(pattern)) {
        if (!found.has(written.toLowerCase())) found.set(written.toLowerCase(), { written, american });
      }
    }
  }
  return [...found.values()];
}

const input = JSON.parse(readFileSync(0, "utf8"));
const texts = NEW_TEXT[input.tool_name]?.(input.tool_input ?? {}) ?? [];
const wrong = process.env.RENZE_ALLOW_BRITISH_SPELLING ? [] : offenders(texts);

if (wrong.length) {
  const list = wrong.map(({ written, american }) => `  ${written} -> ${american}`).join("\n");
  process.stderr.write(
    `Blocked: write US English. British spelling in the new text:\n${list}\n` +
      "Rewrite and try again. For a proper noun or a third-party name that is spelled " +
      "that way, set RENZE_ALLOW_BRITISH_SPELLING=1 for the call.\n",
  );
  process.exit(2);
}
