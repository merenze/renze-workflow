# renze-workflow

My personal Claude Code marketplace, holding my development workflow as skills.

| Skill                | Purpose                                                                                 |
|----------------------|-----------------------------------------------------------------------------------------|
| `renze-tdd`          | Strict red-green-refactor loop with an approval pause after every iteration             |
| `renze-git`          | Commit headers, pull request titles, splitting a diff by scope, when to push, rebasing, conflicts, reverts   |
| `renze-architecture` | Architecture rules, the heavy-collaborator test, refactoring checklist, smell reporting |
| `renze-prose`        | Writing prose an agent reads as instructions: imperative, no hedging, no unnamed exceptions, no fat, and reporting the edits made to my wording |
| `renze-working-agreement` | Evidence before claims, exact scope, look before asking, plans, writing, marking comments posted as me |
| `autonomous-development` | Default when implementing an approved plan, otherwise opt-in: run many TDD iterations without the per-iteration pause, for a granted scope; by default, implement and deliver (PR plus its automated review threads, or a push on the default branch) |
| `concurrent-development` | Running several streams at once over a coherent issue set: one agent per repository, the batch, plan-then-dispatch, plan versus reusable procedure, and the workspace's standing, volatile, and decided context |
| `retrospective` | On request: analyze past sessions and recommend plugin improvements, read only |

The agent commits approved iterations locally, one commit per artifact scope. Under an autonomous grant (explicit, or from approving a plan), it commits each verified iteration without waiting for approval. A `PreToolUse` hook blocks force push, a `git merge` into a protected branch, `gh pr merge`, and completing a PR with `az repos`. The one force push it allows publishes a rebase of an unprotected working branch, with a lease on an exact sha. A plain push is allowed by the hook; `renze-git` decides when to push. See [Commit policy](docs/commit-policy.md).

A second `PreToolUse` hook keeps writing in US English: it blocks a `Write`, `Edit`, or `NotebookEdit` whose new text carries a British spelling, such as `licence` for `license`, and names the American form to use. For a proper noun or third-party name spelled that way, set `RENZE_ALLOW_BRITISH_SPELLING=1` for the call. The rule it enforces lives in the `renze-working-agreement` skill.

Test the hooks with `node --test plugins/renze-workflow/hooks/block-human-git.test.mjs` and `node --test plugins/renze-workflow/hooks/require-american-spelling.test.mjs`, and the retrospective's transcript digester with `node --test plugins/renze-workflow/scripts/condense-session.test.mjs`.

## Install

```text
/plugin marketplace add merenze/renze-workflow
/plugin install renze-workflow@renze-workflow
```

The hook needs Node.js on `PATH`. Without it, the hook fails and force push and a merge into a protected branch are not blocked.

To work on the plugin, add the local clone instead: `/plugin marketplace add <path-to-clone>`.

Bump `version` in `plugins/renze-workflow/.claude-plugin/plugin.json` and in `.claude-plugin/marketplace.json` when publishing changes, so installed copies update.

The always-on pointers live in `~/.claude/CLAUDE.md` and `~/.claude/renze/ARCHITECTURE.AGENTS.md`. They name these skills so the skills trigger on every code change.
