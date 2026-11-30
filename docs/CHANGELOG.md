# Changelog

## Unreleased

### Changed

- The agent now commits approved iterations itself, with Conventional Commit headers scoped to one artifact each. See [Commit policy](commit-policy.md).
- The hook no longer blocks a plain `git push`. It blocks only force push, merge, `gh pr merge`, and completing a PR. `RENZE_PUSH_GRANTED_AGENTS` and `RENZE_PUSH_ALLOWED_REMOTES` are gone.
- Revert commits use a Conventional header, `revert(scope): Revert "<original header>"`, never git's default.
