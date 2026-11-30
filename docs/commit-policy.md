# Commit policy

The agent commits approved TDD iterations locally, one commit per artifact scope. I cherry-pick commits by scope to control release order, so a scoped commit touches only its artifact.

The rules live in the `renze-tdd` skill, section "Commits". In short:

- Headers use Conventional Commits: `type(scope): subject`. The scope names an application or library in the repository.
- A diff that touches several artifacts becomes one commit per artifact. Hunks in one file are split across commits when possible.
- A change that cannot be split, such as a shared pipeline or CI template, gets one commit with no scope.

## Hook

`plugins/renze-workflow/hooks/block-human-git.mjs` runs as a `PreToolUse` hook. It blocks `git push`, `git merge`, `gh pr merge`, and completing a PR with `az repos`. It allows `git commit`.

One exception: the hook lets the subagent types listed in the `RENZE_PUSH_GRANTED_AGENTS` environment variable run a plain `git push`. The list is comma-separated, for example `my-plugin:fixer`. Set it in the `env` block of your settings.json. The hook identifies a subagent by the `agent_type` field that Claude Code adds to hook input for subagent tool calls. The main session never gets the grant. Force push (`-f`, `--force`, `--force-with-lease`, `+refspec`) stays blocked for everyone.

A second exception: `RENZE_PUSH_ALLOWED_REMOTES` allows a plain `git push` from any session, the main session included, when the repo's `origin` URL contains one of its comma-separated fragments, for example `dev.azure.com/My-Org`. The hook reads `origin` in the session's working directory. Use it for an environment where pushing is sometimes required; the skill for that environment decides when to push. Force push stays blocked here too.

The hook matches the whole command text, so a command that only mentions a blocked action (for example, in a heredoc) is blocked too.

## How to test it

    node --test plugins/renze-workflow/hooks/block-human-git.test.mjs

The allowed-remote tests build a throwaway repo in the temp folder with a set `origin`. They cover a plain push allowed, a force push blocked, and a push to an unlisted remote blocked.

## Related

- [renze-tdd skill](../plugins/renze-workflow/skills/renze-tdd/SKILL.md)
- [README](../README.md)
