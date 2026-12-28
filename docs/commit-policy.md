# Commit policy

The agent commits approved TDD iterations, or verified iterations under an autonomous grant (`autonomous-development` skill; an approved plan grants it by default), locally, one commit per artifact scope. An autonomous commit is verified, not reviewed; it may carry `Decision:` lines in its body for choices made under uncertainty. I cherry-pick commits by scope to control release order, so a scoped commit touches only its artifact.

The rules live in the `renze-git` skill. `renze-tdd` decides when an iteration may be committed; `renze-git` decides how. In short:

- Headers use Conventional Commits: `type(scope): subject`. The scope names an application or library in the repository.
- A diff that touches several artifacts becomes one commit per artifact. Hunks in one file are split across commits when possible.
- A change that cannot be split, such as a shared pipeline or CI template, gets one commit with no scope.

## Hook

`plugins/renze-workflow/hooks/block-human-git.mjs` runs as a `PreToolUse` hook. It blocks force push (`-f`, `--force`, `--force-with-lease`, `+refspec`), a `git merge` into a protected branch, `gh pr merge`, and completing a PR with `az repos`. It allows `git commit` and a plain `git push`.

### Merges

A merge lands on whichever branch is checked out, and the command text does not name it, so the hook reads the current branch of the repository the merge would run in — the `-C <path>` directory when the command gives one, otherwise the tool's working directory.

A merge into a protected branch belongs to me. A merge into any other branch, such as a QA or development branch, is ordinary agent work and is allowed.

The hook blocks the merge rather than guessing when it cannot establish the landing branch:

- the repository is on a detached `HEAD`
- no working directory reached the hook
- the command changes directory first (`cd`, `pushd`, `Set-Location`), which would make the working directory the wrong thing to read

`gh pr merge` and completing a PR with `az repos` stay blocked outright. Their target branch lives in the pull request, not in the command, so the hook cannot tell a QA pull request from one into a default branch.

It allows one form of force push, for publishing a rebase of the agent's own working branch:

```text
git [-C <path>] push --force-with-lease=<branch>:<full sha> origin <branch>
```

That must be the whole command. The sha is the remote commit being replaced; a lease without one compares against the remote-tracking ref, which any fetch updates, so it can overwrite commits nobody has seen.

This form is still blocked for the protected branches: `main`, `master`, `trunk`, `develop`, and `release/*`. The same list decides which merges are blocked. To protect more branches, set `RENZE_PROTECTED_BRANCHES` to comma-separated names, or prefixes ending in `*`, for example in the `env` of a project's `.claude/settings.json`:

```json
{ "env": { "RENZE_PROTECTED_BRANCHES": "proposal/*,staging" } }
```

The hook checks only the command's form. Whether the branch is the agent's own, has another branch stacked on it, or is a default branch with an unusual name is checked by the `renze-git` skill, in "Rebasing a pushed branch".

The hook does not decide when a plain push is right. The `renze-git` skill does, in its "Pushing" section: commits stack locally, and a push happens only when I ask, when a pipeline must deploy for testing, for a pull request or its review fixes, for a teammate handoff, or when the agreed plan is done. A push goes only to the working branch, and never deploys to production unless I ask.

To bring in another branch, such as the merge target when resolving conflicts, the agent rebases instead of merging. It rewrites pushed commits only for a real conflict or a required update, and stops and asks first if the branch is shared or protected, holds someone else's commits, or has another branch stacked on it.

On conflicts, the agent resolves the ones it is confident about. It never aborts: it describes each conflict it cannot resolve, leaves it for me, and continues only when I say so.

The hook matches the whole command text, so a command that only mentions a blocked action (for example, in a heredoc) is blocked too.

## How to test it

    node --test plugins/renze-workflow/hooks/block-human-git.test.mjs

## Related

- [renze-git skill](../plugins/renze-workflow/skills/renze-git/SKILL.md)
- [renze-tdd skill](../plugins/renze-workflow/skills/renze-tdd/SKILL.md)
- [README](../README.md)
