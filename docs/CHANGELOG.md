# Changelog

## Unreleased

### Changed

- The agent now commits approved iterations itself, with Conventional Commit headers scoped to one artifact each. Push and merge stay blocked. See [Commit policy](commit-policy.md).
- The push hook lets subagent types listed in `RENZE_PUSH_GRANTED_AGENTS` run a plain `git push`. Force push stays blocked for everyone.
- The push hook allows a plain `git push` from any session when `origin` matches a fragment in `RENZE_PUSH_ALLOWED_REMOTES`. Force push stays blocked there, and a test covers it.
- Revert commits use a Conventional header, `revert(scope): Revert "<original header>"`, never git's default.
