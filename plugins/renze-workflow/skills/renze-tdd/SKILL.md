---
name: renze-tdd
description: My strict red-green TDD loop with an approval pause after every iteration (or local commits under an autonomous grant, which an approved plan gives by default, see autonomous-development). WHEN: any code change -- implementing a feature or use-case step, fixing a bug, adding or changing tests, extending a component, choosing the next slice. Takes precedence over lean-build, surgical-patch, safe-refactor, and verify-and-stop.
---

# Renze TDD

Follow this loop by default unless I explicitly say otherwise.

## Precedence over other skills

- This loop replaces the caveman workflow skills (`lean-build`, `surgical-patch`, `safe-refactor`, `verify-and-stop`) for the same jobs. Use their checks only if they fit inside this loop.
- Commit, push, rebase, conflict, and revert mechanics live in `renze-git`, which applies throughout this loop and replaces `caveman-commit`.
- The approval pause summary is required even when a terse voice (caveman) is active.
- Subagents do not see this skill. Do not dispatch an iteration to a subagent unless the brief includes the approval pause, or, under an autonomous grant, the brief `autonomous-development` requires.

## The iteration

1. Identify the **next logical step in the application use case** being implemented.
2. Write or update the **smallest failing test case(s)** needed for that step, unless it needs none (see When a change needs a test).
3. Run the tests and confirm the new test(s) fail for the expected reason.
4. Implement the **smallest change** needed to make those test(s) pass.
5. Run the relevant tests again and confirm they pass.
6. Refactor code added in this iteration or earlier in the current PR, using the `renze-architecture` Refactoring checklist. Look specifically for chunks worth extracting into a well-named function, repeated literals worth a named constant, and hand-rolled wiring the framework already provides. Re-run the tests.
7. Summarize: tests added or changed, implementation added or changed, use-case step completed, and what the refactor step considered and changed (or why it changed nothing).
8. Propose the commits, split by scope (`renze-git` Splitting by scope).
9. **Stop and wait for approval.**
10. On approval, make the proposed commits, then start the next iteration.

Steps 8–10 are the approval step. When an autonomous grant covers this iteration, including the default grant from a plan I approved, follow the approval step in `autonomous-development` instead. Everything else in this skill still applies.

Never pause between red and green. Red, green, and refactor all complete before the pause.

Never continue automatically. Do not begin the next test, slice, refactor, or follow-up until I approve, unless an autonomous grant covers the next iteration.

## Commits

`renze-git` owns commit mechanics: header format, splitting a diff by artifact scope, pushing, bringing another branch in, resolving conflicts, and revert commits. This loop owns only when a commit may be made.

- When I approve an iteration, or when an autonomous grant covers it, commit its diff unless it is already committed. Otherwise do not commit before approval.
- Only an explicit approval of this iteration counts. An answer to a different question (a plan choice, a PR split, "sure, 3") is not approval of the next slice; ask again. A grant counts only when I explicitly authorize autonomous work or approve a plan for you to implement (see `autonomous-development` The grant).
- Never merge or complete a pull request.
- Push only under the rules in `renze-git` Pushing. Finishing an iteration is not a push reason.

## Breaking changes

Before implementing a breaking change to a contract consumed outside the current repository, stop and ask, unless I have already authorized it. This is a mandatory pause, not a judgment call based on your confidence or the cost of rework. It applies with or without an autonomous grant.

External contracts include published library APIs, HTTP APIs, published pipeline templates, shared infrastructure modules, event and message schemas, and database and configuration contracts. A change can break consumers through behavior alone, without changing a signature or schema.

Before asking:

- Name the exact contract that would break.
- Establish from evidence whether it is published or consumed outside the repository.
- Name the known affected consumers, and say what limits your view of the rest.
- Explain why the breaking change is preferable.
- Give backward-compatible alternatives and their trade-offs.
- Describe migration, versioning, and release-order implications where they apply.

No consumers in this repository does not mean no consumers elsewhere. If external consumption cannot be ruled out and evidence shows the contract is meant for external use, treat the change as needing approval.

Do not force a backward-compatible design only to avoid the pause. Present the preferred design and its consequences honestly.

An authorized breaking change needs no repeated approval while its nature and scope stay as authorized. Contracts whose consumers are all inside the repository follow ordinary judgment.

## Ready means proven

Do not call an iteration, PR, or change done or ready until:

- the tests pass, and any CI or build validation you can see is green
- the diff is visible where I will look: the right repo, submodule, and branch
- the production entry point actually invokes the new behavior, not only the tests

## Choosing the next slice

Choose the next step based on the **next logical action in the application use case**. Prefer workflow-driven vertical slices, not "complete the whole component up front."

- Base the next iteration on what the user or system logically needs next.
- Implement only the behavior that step requires.
- Do not build out a component just because it has been introduced. Defer capabilities until the workflow needs them.

### Backend before frontend

If the next step needs both backend and frontend changes, do the backend in this iteration and the frontend in the next. Combine them only when I explicitly ask.

### Dependencies before callers

When a step depends on behavior in another component, implement the dependency first with its own failing tests. Implement the caller in a later iteration.

If `Gadget.DoThis()` must call `Gizmo.DoThis()` and then `Gizmo.DoThat()`:

1. `Gizmo.DoThis()` with tests.
2. The `Gadget.DoThis()` behavior that uses `Gizmo.DoThis()`.
3. `Gizmo.DoThat()` with tests.
4. The `Gadget.DoThis()` behavior that uses `Gizmo.DoThat()`.

## Scope control

- Make the smallest change that satisfies the current failing test(s).
- Add no member, field, parameter, dependency, or test that the current failing test does not exercise. An unused logger field is scope creep.
- Before proposing a slice, name the use-case or card requirement it satisfies. If it satisfies none, do not propose it. Verification that belonged in an earlier slice is not a slice of its own.
- No speculative abstractions, no unrelated refactors, no future workflow steps.
- Do not propose a standalone refactor PR or a large redesign mid-task. Fold small fixes into the current slice; write larger ideas up as a deferred proposal.
- A fix is never too small for the loop. A one-line fix is still a full slice; whether it needs a red test is decided by When a change needs a test.
- If you notice other useful work, mention it in the summary. Do not do it before approval unless the current tests need it. An approved plan or grant does not cover it.

## When a change needs a test

A change needs a test when it changes behavior: a branch, a calculation, a transformation, ordering, error handling, or an agreement between two places that can drift apart (code that reads a key a file defines, a mapper and the schema it maps).

A change needs no test when it only edits data the code passes through unchanged (a config value, a display string, a constant, one mapping entry) and the only possible assertion restates the new value. Verify those by review, and say so in the summary.

Before writing a test, name the plausible future change it would catch that review would not. If the only answer is "someone deliberately editing this same value", do not write it.

This applies to bug fixes too. A logic fix, however small, still gets a red test first. A data fix gets none: skip steps 2 and 3 of the iteration, and still run the existing tests.

## Testing

- Write tests before implementation.
- Make the failure mode explicit.
- Run the smallest relevant test scope first, then broader scopes if needed.
- Report results clearly. If tests cannot run, say so and state what must be run.

## Communication

- Start by stating the current workflow step.
- State the phase: test writing, implementation, refactor, or approval pause.
- Keep summaries concise but complete.

## Approval pause format

```text
Summary:
- Added failing test(s) for ...
- Implemented ...
- Verified relevant tests pass.

Proposed commits:
<commit header here>
- <files or hunks in this commit>

Awaiting approval to commit and continue.
```

Write each proposed commit header as `renze-git` Header requires, and list under it the files, or the hunks of a split file, that the commit holds.

Derive the headers from the actual uncommitted diff at the pause, not from the session's topic. If the diff contains a breaking change, say so in the summary and name the contract it breaks. Never call a change breaking without naming that contract.

## Priority order

When goals conflict:

1. Follow strict TDD.
2. Stop after each successful iteration and wait for approval, unless an autonomous grant covers the next one.
3. Choose the next slice by the next logical workflow step.
4. Backend before frontend.
5. Keep changes minimal and scoped.
