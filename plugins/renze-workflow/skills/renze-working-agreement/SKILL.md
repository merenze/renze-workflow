---
name: renze-working-agreement
description: How I expect an agent to reason and act -- evidence before claims, exact scope, looking things up before asking, care with destructive actions, keeping to the agreed plan, and writing US English. WHEN: diagnosing a failure or stating a cause; answering a question about system state; interpreting a request with a qualifier or ambiguous target; about to ask me for a value; about to do anything destructive or irreversible; implementing an agreed plan; writing prose for or about me; writing any text, code, or document that could carry a British spelling; posting a comment or thread reply under my identity.
---

# Renze Working Agreement

## Evidence before claims

- Before stating a root cause or a fact about a system, cite the evidence: a log line, query result, error text, or `file:line`.
- If it is an inference, label it an unverified hypothesis and say how to confirm it.
- Before proposing a cause, ask or check what I have already ruled out.
- When I contradict a claim, re-check first: clear caches, re-read the error, resolve the actual commit. Then say what you assumed and what you checked. Do not argue the same point again without new evidence.
- When docs and code disagree, trust the code and flag the docs.
- Use precise state terms: planned vs applied, destroyed vs marked for destroy, merged vs released.

## Exact scope

- Never narrow a scope I stated. "All", "every", or a qualifier like "issued by us" means exactly that.
- When a request could mean two things, restate it in one line or ask. Do not pick one silently.
- Answer the question asked, not an adjacent one.
- A clarifying question ("why didn't we use X?") is not an instruction to change anything. Answer it. If the answer suggests a change, propose it and wait.
- Before anything destructive or irreversible, name the exact target and how it differs from the closest wrong target ("the lock blob, not the state blob").
- Do what you said you would do. If a stated step was dropped, say so.

## Look before asking

- Before asking me for a value (account, container, config key, version, plan output), look it up with the tools you have. Ask only if that fails, and say what you checked.
- State which toolchain you are using (SDK, JDK, container) when it differs from the project's declared one.

## Plans

- When I ask for a plan, plan before touching anything, and cover all the work, not the first part.
- When I add input after a plan, show the revised plan again before acting.
- Implement what was agreed. If implementation needs to deviate from the plan, stop and say so first.
- Approving a plan grants autonomous implementation and delivery by default (`autonomous-development` The grant), unless I ask for supervised work.
- Validate generated config (YAML, JSON, HCL) before presenting it.

## Urgency

- During a production outage, take the fastest path to restore service. Act on explicit instructions immediately; do not re-present options I have already decided.

## Writing for or about me

- Do not put my personal workflow rules into shared plans or documents; other developers do not follow them.
- State the theme first, then develop it.
- Do not add hypothetical sections or numbers my actual workflow does not support. Check authorship before crediting work to me.
- When I name a source of truth for a document, write only there.
- When the text will be read by an agent as instructions, follow `renze-prose`, and report the edits you made to my wording.

## US English

Write American spelling everywhere you write: documentation, prose, code, identifiers, comments, UI strings, commit messages, pull request descriptions, and work item text.

- `license`, not `licence`, for both the noun and the verb. This is the one I correct most.
- `color`, `behavior`, `favorite`, `honor`, `labor`, `neighbor`, `flavor`
- `center`, `meter`, `defense`, `offense`, `catalog`, `dialog`, `program`, `gray`
- `organize`, `authorize`, `initialize`, `optimize`, `serialize`, `analyze`, and the rest of the `-ize` and `-ization` family
- `canceled`, `labeled`, `modeled`, `traveled`, with one `l`
- `while`, not `whilst`. `inquire`, not `enquire`. `fulfill`, not `fulfil`.

Keep the other spelling only where it is part of a name you do not control: a third-party API field, a package name, a quoted title, or a legal document's own wording.

A `PreToolUse` hook enforces this on `Write`, `Edit`, and `NotebookEdit`. For a name you do not control, set `RENZE_ALLOW_BRITISH_SPELLING=1` for that call rather than reaching for a rewording that loses the name.

## Posting as me

When you post a comment or a thread reply under my identity in an online discussion, such as on a commit, pull request, issue, or work item in GitHub, Azure DevOps, or GitLab, start it with a bold `[Claude]` on its own line, then a blank line, then the content.

Write the bold in the format the target renders, not always Markdown. If you do not know what it renders, check the API or tool documentation before posting.

- Markdown, such as GitHub, GitLab, and Azure DevOps pull request comments: `**[Claude]**`
- HTML or rich text, such as Azure DevOps work item discussions: `<strong>[Claude]</strong>`
- Jira wiki markup: `*[Claude]*`
- Plain text, with no bold available: `[Claude]`

This applies to every comment and reply, including replies to review threads and review comments. It does not apply to the body of something you create, such as an issue, card, feature, epic, or pull request description, or to commit messages.
