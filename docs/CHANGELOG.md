# Changelog

## 1.15.0 — 2026-12-29

### Added

- `concurrent-development` says how to run several streams of my work at once over a coherent issue set: the partition is the repository and never two agents in one, the batch is at most one ready issue per repository, order comes from whatever the tracker records as a dependency, and the cadence is present one plan, wait for approval, dispatch, write the next plan while it runs. It says to separate the need an issue states from the design it prescribes, and to brief every subagent that it owns one repository, never merges, and never force-pushes.
- `concurrent-development` chooses between a disposable plan per issue and a durable procedure per work type by whether the set repeats one piece of work across many targets, and says to correct a procedure in place rather than leave the old way standing beside the new one.
- `concurrent-development` puts the workspace's context in three tiers -- standing, volatile, and decided -- each with one owner, with a fact written in exactly one of them, context retired when its work merges, and a context change committed and pushed in the same turn when the workspace carries no build.
- `concurrent-development` keeps a ledger of failures that recurred, and says to fix each at the highest tier it reaches: a default, then a gate, then prose. Drawn from one program's record of which written rules held and which did not; the escalation rule itself has not yet been exercised by a recurrence.

## 1.14.0 — 2026-12-28

### Added

- `renze-prose` says how to write prose an agent reads as instructions, in any repository: imperative and addressed to the agent, no hedging words, exceptions named, one rule per sentence, concrete paths and commands, and no fat. It also says to report the edits made to my wording, with the reason for each, and to restore my wording exactly when I ask.

## 1.13.0 — 2026-12-28

### Added

- A `PreToolUse` hook on `Write`, `Edit`, and `NotebookEdit` blocks new text, or a new file path, that carries a British spelling, and names the American form to use. It reads only the text an edit introduces, so correcting a British spelling is never blocked by the word being removed. `RENZE_ALLOW_BRITISH_SPELLING=1` allows a proper noun or third-party name spelled that way.
- `renze-working-agreement` gains "US English", listing the words that come up, with `license` first.

## 1.12.0 — 2026-12-28

### Changed

- The merge block applies only to a merge that lands on a protected branch. The hook reads the current branch of the `-C` directory when the command gives one, otherwise of the tool's working directory, and blocks rather than guesses when that branch cannot be read: a detached `HEAD`, no working directory, or a directory change in the command. A merge into a QA or development branch is allowed. Completing a pull request from the GitHub or Azure CLI stays blocked outright, because its target branch lives in the pull request, not in the command.

## 1.11.0 — 2026-12-26

### Added

- `retrospective` collects corrections from feedback on plans and from review comments the agent read on commits and pull requests, not only from the conversation. It says how to find each, whose words they are, and when they count as one correction. It may fetch a truncated review thread from its host, read only.
- `retrospective` counts a clarifying question as a correction when it led to a different plan or implementation that I approved.
- `renze-working-agreement` says a clarifying question is not an instruction to change anything: answer it, and propose any change it suggests.
- `condense-session.mjs` prints the plan line that an `On the plan:` comment refers to, as `PLAN NOTE (harness-written)`.

## 1.10.0 — 2026-12-23

### Added

- `renze-git` says which pull requests may be opened: one goes only into a branch of the same repository, and a fork-to-upstream pull request is never opened under autonomous development, even when upstream invited one. The agent prepares the branch, diff, and PR body and hands it over; only my explicit authorization of that pull request opens it. `autonomous-development` says a grant never covers it.

## 1.9.0 — 2026-12-23

### Added

- `renze-git` gains "Pull requests": a pull request title is written as the commit header for its whole diff, unless a project-specific or workspace-specific convention overrides it.

### Changed

- `renze-architecture` says when to extract a function: when its name tells the reader something the code does not, stopping when the name would only restate the body. The volatility rule now covers only classes and modules, so it no longer argues against extracting functions.
- Skills are shorter: hedges, slogans, and repeated instructions that gave the agent nothing to act on are gone. Repeated safety rules stay, because skills load separately.

## 1.8.0 — 2026-12-23

### Added

- `RENZE_PROTECTED_BRANCHES`: comma-separated branch names, or prefixes ending in `*`, that the hook protects from force push in addition to `main`, `master`, `trunk`, `develop`, and `release/*`.

### Changed

- The agent may publish a rebase of its own working branch. The hook allows exactly `git push --force-with-lease=<branch>:<full sha> origin <branch>` for an unprotected branch, and still blocks every other force push. `renze-git` gains "Rebasing a pushed branch": when it is allowed, when to stop and ask, and what to check and report. An autonomous grant covers it.

### Fixed

- The hook recognizes a git command whose `-C` path is quoted and contains a space. A force push or merge written that way was not blocked.

## 1.7.0 — 2026-12-17

### Added

- `renze-working-agreement` gains "Posting as me": a comment or thread reply posted under my identity in an online discussion starts with a bold `[Claude]` on its own line, written in the target's format (Markdown `**[Claude]**`, HTML `<strong>[Claude]</strong>`, Jira `*[Claude]*`, or plain `[Claude]`). Bodies of created items (issues, cards, features, epics, PR descriptions) and commit messages do not.

## 1.6.0 — 2026-12-17

### Changed

- Approving a plan now grants `autonomous-development` with the default extent (implement and deliver), unless the approval names another extent or asks for supervised work. Without an approved plan or an explicit grant, the `renze-tdd` per-iteration pause still applies. Picking an option or adding input to a plan is not approval.

## 1.5.0 — 2026-12-14

### Changed

- `renze-tdd` defines when a change needs a test: behavior, and agreements between two places that can drift apart, get one; a data-only edit whose only assertion would restate the new value is verified by review. A logic fix, however small, still gets a red test. This replaces the rule against testing declarative configuration.
- `renze-architecture` pushes back on over-splitting: a split needs a second reason to change that exists today, a private method comes before a new class, a type models only distinctions a requirement or caller branches on, and a result type must cross a boundary or have several consumers. The refactoring checklist asks whether an extraction still earns its place once a change makes it carry more. "Extract classes freely" is gone.
- `autonomous-development`: a grant with no named extent now defaults to implementing the plan (or instructions, or work item) and delivering it: on a working branch, push, open a PR, and answer the review threads opened automatically at creation; on the default branch, push. A named extent replaces the default.

## 1.4.0 — 2026-12-02

### Added

- `renze-git` skill: commit headers, splitting a diff by artifact scope, when to push, rebasing another branch in, resolving conflicts, and revert commits. These rules apply outside a TDD loop too, so they no longer live in `renze-tdd`. It replaces `caveman-commit`.

### Changed

- `renze-tdd` no longer holds git mechanics. It keeps authority over when an iteration may be committed and cites `renze-git` for how. `autonomous-development` and the commit policy cite `renze-git` for commit splitting, pushing, reverts, and history.

## 1.3.0 — 2026-12-01

### Added

- `retrospective` skill: on explicit request, analyzes past Claude Code sessions and recommends the smallest improvements to this plugin, including removals and no change. Read only; the report stays in the conversation. `scripts/condense-session.mjs` condenses a session transcript into a traceable digest (`--meta` for a one-line summary).

## 1.2.0 — 2026-11-30

### Added

- `autonomous-development` skill: an explicit, scoped grant lets the agent commit verified TDD iterations without the per-iteration pause. It pauses at mandatory boundaries, or when my input is worth the interruption.
- `renze-tdd` gains a "Breaking changes" section: stop and ask before breaking a contract consumed outside the repository, unless already authorized.

### Changed

- `renze-tdd` steps 8–10 are now "the approval step"; an autonomous grant replaces it. The commit, subagent, pushing, and priority rules say so explicitly.

## 1.1.0 — 2026-11-30

### Changed

- `renze-tdd` prefers a rebase over a merge to bring in another branch, and stops to ask before rewriting pushed commits. On conflicts it resolves what it confidently can, never aborts, and hands the rest to me.

## 1.0.0 — 2026-11-30

### Changed

- The hook no longer blocks a plain `git push`. It blocks only force push, merge, `gh pr merge`, and completing a PR. `RENZE_PUSH_GRANTED_AGENTS` and `RENZE_PUSH_ALLOWED_REMOTES` are gone.
- `renze-tdd` gains a "Pushing" section: stack commits locally and push only for a listed reason, such as a pipeline deploy for testing, a pull request, or finished work.

## 0.2.0 — 2026-11-30

### Changed

- The agent now commits approved iterations itself, with Conventional Commit headers scoped to one artifact each. See [Commit policy](commit-policy.md).
- Revert commits use a Conventional header, `revert(scope): Revert "<original header>"`, never git's default.
