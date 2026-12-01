# Changelog

## Unreleased

### Added

- `retrospective` skill: on explicit request, analyzes past Claude Code sessions and recommends the smallest improvements to this plugin, including removals and no change. Read only; the report stays in the conversation. `scripts/condense-session.mjs` condenses a session transcript into a traceable digest (`--meta` for a one-line summary).
- `autonomous-development` skill: an explicit, scoped grant lets the agent commit verified TDD iterations without the per-iteration pause. It pauses at mandatory boundaries, or when my input is worth the interruption.
- `renze-tdd` gains a "Breaking changes" section: stop and ask before breaking a contract consumed outside the repository, unless already authorized.

### Changed

- `renze-tdd` steps 8–10 are now "the approval step"; an autonomous grant replaces it. The commit, subagent, pushing, and priority rules say so explicitly.

- The agent now commits approved iterations itself, with Conventional Commit headers scoped to one artifact each. See [Commit policy](commit-policy.md).
- The hook no longer blocks a plain `git push`. It blocks only force push, merge, `gh pr merge`, and completing a PR. `RENZE_PUSH_GRANTED_AGENTS` and `RENZE_PUSH_ALLOWED_REMOTES` are gone.
- `renze-tdd` gains a "Pushing" section: stack commits locally and push only for a listed reason, such as a pipeline deploy for testing, a pull request, or finished work.
- `renze-tdd` prefers a rebase over a merge to bring in another branch, and stops to ask before rewriting pushed commits. On conflicts it resolves what it confidently can, never aborts, and hands the rest to me.
- Revert commits use a Conventional header, `revert(scope): Revert "<original header>"`, never git's default.
