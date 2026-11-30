---
name: renze-tdd
description: My strict red-green TDD loop with an approval pause after every iteration (or local commits under an explicit autonomous grant, see autonomous-development). WHEN: any code change -- implementing a feature or use-case step, fixing a bug, adding or changing tests, extending a component, choosing the next slice. Takes precedence over lean-build, surgical-patch, safe-refactor, and verify-and-stop.
---

# Renze TDD

Follow this loop by default unless I explicitly say otherwise.

## Precedence over other skills

- This loop replaces the caveman workflow skills (`lean-build`, `surgical-patch`, `safe-refactor`, `verify-and-stop`) for the same jobs. Use their checks only if they fit inside this loop.
- The commit rules below replace `caveman-commit`.
- The approval pause summary is required even when a terse voice (caveman) is active.
- Subagents do not see this skill. Do not dispatch an iteration to a subagent unless the brief includes the approval pause, or, under an autonomous grant, the brief `autonomous-development` requires.

## The iteration

1. Identify the **next logical step in the application use case** being implemented.
2. Write or update the **smallest failing test case(s)** needed for that step.
3. Run the tests and confirm the new test(s) fail for the expected reason.
4. Implement the **smallest change** needed to make those test(s) pass.
5. Run the relevant tests again and confirm they pass.
6. Refactor code added in this iteration or earlier in the current PR, using the `renze-architecture` Refactoring checklist. Look specifically for chunks worth extracting into a well-named function, repeated literals worth a named constant, and hand-rolled wiring the framework already provides. Re-run the tests.
7. Summarize: tests added or changed, implementation added or changed, use-case step completed, and what the refactor step considered and changed (or why it changed nothing).
8. Propose the commits, split by scope (see Commits).
9. **Stop and wait for approval.**
10. On approval, make the proposed commits, then start the next iteration.

Steps 8–10 are the approval step. When I have granted autonomous work that covers this iteration, follow the approval step in `autonomous-development` instead. Everything else in this skill still applies.

Never pause between red and green. Red, green, and refactor all complete before the pause.

Never continue automatically. Do not begin the next test, slice, refactor, or follow-up until I approve, unless an autonomous grant covers the next iteration.

## Commits

- When I approve an iteration, or when an autonomous grant covers it, commit its diff unless it is already committed. Otherwise do not commit before approval.
- Only an explicit approval of this iteration counts. An answer to a different question (a plan choice, a PR split, "sure, 3") is not approval of the next slice; ask again. A grant counts only when I explicitly authorize autonomous work (see `autonomous-development`).
- Never merge or complete a pull request.
- Push only under the rules in Pushing.

### Pushing

A push can trigger pipelines, such as dev deployments. Running one for an intermediate state nobody will test wastes agents and other resources. So stack commits locally by default, and push only for one of these reasons:

1. I ask for a push.
2. A pipeline must deploy or publish an artifact for testing.
3. A pull request is being opened.
4. An open pull request needs the fixes: reviewers and build validation see only pushed commits. Push all review fixes at once, not one push per comment.
5. A teammate needs the branch to review, pair, or take over.
6. The work is done: every step of the agreed plan is implemented and committed. If your next move would be to ask me what is next, push first.

These reasons apply unchanged under an autonomous grant. Finishing a grant is reason 6 only when it finishes the agreed plan. Reason 2 needs judgment: push when the pipeline result is worth its cost, not after every commit.

Before each push, name the reason in one line. Then push the whole stack with a plain `git push`.

Suggest, never push on your own: when the oldest unpushed commit on the working branch is 24 hours old or more, offer a push as an off-machine backup. Check at the approval pause with `git log HEAD --not --remotes --format=%cI | tail -1`.

Push only the branch you are working on, even when it is the default branch. Never push anything that would deploy to production unless I ask for that push. Never force push; the hook blocks it.

### Incorporating another branch

To bring another branch into the working branch, rebase; never merge. The usual case is resolving conflicts with the branch it will merge into, such as the default branch or a feature branch.

1. `git fetch`, then `git rebase origin/<branch>`. To update from the working branch's own remote, use `git pull --rebase`, never a plain `git pull`, which merges.
2. Resolve conflicts commit by commit. Keep each commit's scope intact. See Resolving conflicts.
3. Re-run the tests before calling the result green.

Never use an interactive rebase.

A rebase rewrites commits. If it would rewrite any commit already pushed, publishing the result needs a force push, which is mine. Check beforehand with `git log --oneline origin/<branch>..origin/<working-branch>`. Any output is a pushed commit the rebase would rewrite: stop and ask before rebasing. A working branch with no remote has nothing pushed.

### Resolving conflicts

This applies to any rebase, merge, cherry-pick, or revert that stops on conflicts.

- Resolve every conflict you can resolve with confidence: you understand what both sides intended and the result keeps both intents.
- When a conflict leaves you uncertain or stuck, never abort. Leave it unresolved and stop. For each one, name the file and hunk, what each side intended, and what you are unsure of.
- I resolve those conflicts. Continue (`GIT_EDITOR=true git rebase --continue`, or the equivalent) only when I tell you to.
- Before continuing, confirm no conflict markers remain (`git diff --check`), then stage the resolved files.

### Revert commits

Never keep git's default revert header. Make it Conventional, with the scope of the reverted commit, and keep the default text after the prefix:

```text
revert(api): Revert "feat(api): add thing"

This reverts commit <full sha>.
```

Use `git revert --no-commit <sha>`, then `git commit` with that message. This applies to every revert, not only in a TDD loop.

### Header

Use Conventional Commits: `type(scope): subject`.

- The scope names the artifact the change belongs to: most often an application or library in the repository.
- The scope may be shorter than the artifact's directory name, but it must identify one artifact without doubt. Reuse the scope that `git log` already uses for that artifact.
- I cherry-pick commits by scope to control release order. A commit with a scope must touch only that artifact.

### Splitting by scope

- If the diff touches several artifacts, make one commit per artifact, each with its own scope.
- If one file holds hunks for several artifacts (for example, a doc updated for two libraries), split the file's hunks across those commits. Stage hunks without an interactive command: write the hunks for one scope to a patch and apply it with `git apply --cached`.
- If a change cannot be split because one hunk affects several artifacts (for example, a shared pipeline or CI template), put it in one commit with no scope: `type: subject`.
- After committing, confirm with `git status` that nothing from the approved diff is left uncommitted.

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
- Do not test purely declarative configuration (one column mapping, one attribute) unless every sibling would get the same test.
- Before proposing a slice, name the use-case or card requirement it satisfies. If it satisfies none, do not propose it. Verification that belonged in an earlier slice is not a slice of its own.
- No speculative abstractions, no unrelated refactors, no future workflow steps.
- Do not propose a standalone refactor PR or a large redesign mid-task. Fold small fixes into the current slice; write larger ideas up as a deferred proposal.
- A fix is never too small for the loop. A one-line bug fix is still a full slice with a red test.
- If you notice other useful work, mention it in the summary. Do not do it before approval unless the current tests need it.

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

Each commit header must be a fenced code block tagged `text`, never a file link. List under it the files, or the hunks of a split file, that the commit holds.

Derive the headers from the actual uncommitted diff at the pause, not from the session's topic. If the diff contains a breaking change, say so in the summary and name the contract it breaks. Never call a change breaking without naming that contract.

Acceptable:

````markdown
```text
refactor(normalizer): extract merge logic into named helpers
```
````

Unacceptable: a markdown link to a file, plain unfenced text, or inline backtick code.

## Priority order

When goals conflict:

1. Follow strict TDD.
2. Stop after each successful iteration and wait for approval, unless an autonomous grant covers the next one.
3. Choose the next slice by the next logical workflow step.
4. Backend before frontend.
5. Keep changes minimal and scoped.
