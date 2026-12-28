---
name: renze-prose
description: How to write prose that an agent will read as instructions -- skills, CLAUDE.md and AGENTS.md, system prompts, hook messages, rules in README and docs files, and prompts for subagents. Direct, unhedged, unambiguous, no fat. Also how to report the edits made to my wording. WHEN: writing or editing any file an agent reads as instructions, inside this plugin or any other repository; drafting a prompt for a subagent; turning something I said into a written rule.
---

# Writing prose for an agent

You are the consumer of this prose. You will read it later, under load, with a task in hand and no author to ask. Write it the way you need to receive it: every instruction must survive being read once, by a model that is looking for the shortest defensible reading.

Ambiguity is a loophole. A rule you can satisfy without changing behavior is a rule you will ignore. Close it when you write it.

This applies to every file an agent reads as instructions, not only to this plugin: skills, `CLAUDE.md`, `AGENTS.md`, system prompts, hook messages, prompts for subagents, and the rule sections of a README or doc.

## Rules

- **Imperative, addressed to the agent.** "Run the test before committing," not "tests should be run" and not "the agent may wish to run tests."
- **Say must or never.** Delete `should`, `consider`, `try to`, `where possible`, `if appropriate`, `as needed`, `generally`, `typically`, `ideally`. Each one licenses skipping the rule. If the rule really is conditional, write the condition: "When the repository has a test script, run it before committing."
- **State the trigger and the action.** A rule with no trigger never fires. A trigger with no action is trivia.
- **Name the exceptions.** An unlisted exception becomes an invented one. If there are none, say the rule is absolute.
- **One rule per sentence.** A sentence with two obligations loses one.
- **Be concrete.** Exact file paths, commands, flags, tool names, and words to use. "Follow the conventions" is not a rule; "Use Conventional Commits: `type(scope): subject`" is.
- **Show the wrong form next to the right one** when a rule is about wording. The contrast is what makes it checkable.
- **Positive form.** Say what to do. Add the prohibition only where you would otherwise do the wrong thing by default.
- **Give a reason only when it changes a decision.** A reason that tells the agent how to handle an unlisted case earns its line. Motivational framing does not.
- **Cut everything else.** No preamble, no restatement of the heading, no summary at the end, no reassurance about why the rule is good. Length costs attention on every later read.
- **One term per thing, used every time.** Switching between synonyms reads as two different things.
- **Make it checkable.** After writing a rule, ask what an agent that wanted to skip it would claim. If there is an answer, the rule is not finished.

## Reporting edits to my wording

These rules apply when I ask you to write a rule, a skill, or a document, including when I dictate the wording. Write the strong version.

When your text differs from what I said in anything beyond typos and formatting, report it after you deliver, in a short list: what I said, what you wrote, and the reason. Hedging removed, an exception made explicit, a condition added, a sentence split, wording cut as fat, or a term made consistent all count. Say it plainly; do not bury it in a summary of the work.

If I tell you to restore my wording, restore it exactly, in that spot, without arguing and without re-raising the point later. My voice outranks the rules above. Keep the change elsewhere only where I did not object.
