# Commit policy

The agent commits approved TDD iterations, or verified iterations under an autonomous grant (`autonomous-development` skill; an approved plan grants it by default), locally, one commit per artifact scope. An autonomous commit is verified, not reviewed; it may carry `Decision:` lines in its body for choices made under uncertainty. I cherry-pick commits by scope to control release order, so a scoped commit touches only its artifact.

The rules live in the `renze-git` skill. `renze-tdd` decides when an iteration may be committed; `renze-git` decides how. In short:

- Headers use Conventional Commits: `type(scope): subject`. The scope names an application or library in the repository.
- A diff that touches several artifacts becomes one commit per artifact. Hunks in one file are split across commits when possible.
- A change that cannot be split, such as a shared pipeline or CI template, gets one commit with no scope.

## Hook

`plugins/renze-workflow/hooks/block-human-git.mjs` runs as a `PreToolUse` hook. It blocks force push (`-f`, `--force`, `--force-with-lease`, `+refspec`), `git merge`, `gh pr merge`, and completing a PR with `az repos`. It allows `git commit` and a plain `git push`.

The hook does not decide when a plain push is right. The `renze-git` skill does, in its "Pushing" section: commits stack locally, and a push happens only when I ask, when a pipeline must deploy for testing, for a pull request or its review fixes, for a teammate handoff, or when the agreed plan is done. A push goes only to the working branch, and never deploys to production unless I ask.

To bring in another branch, such as the merge target when resolving conflicts, the agent rebases instead of merging. If the rebase would rewrite pushed commits, it stops and asks first, because publishing the result needs a force push.

On conflicts, the agent resolves the ones it is confident about. It never aborts: it describes each conflict it cannot resolve, leaves it for me, and continues only when I say so.

The hook matches the whole command text, so a command that only mentions a blocked action (for example, in a heredoc) is blocked too.

## How to test it

    node --test plugins/renze-workflow/hooks/block-human-git.test.mjs

## Related

- [renze-git skill](../plugins/renze-workflow/skills/renze-git/SKILL.md)
- [renze-tdd skill](../plugins/renze-workflow/skills/renze-tdd/SKILL.md)
- [README](../README.md)
