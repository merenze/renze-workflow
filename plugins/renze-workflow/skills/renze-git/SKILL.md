---
name: renze-git
description: My git rules -- Conventional Commit headers, pull request titles, splitting a diff by artifact scope, when to push, rebasing another branch in, resolving conflicts, and revert commits. WHEN: writing or proposing a commit, opening or retitling a pull request, staging or splitting a diff, deciding whether to push, bringing another branch in, a rebase or merge stopped on conflicts, reverting a commit. Applies in and out of a TDD loop. Takes precedence over caveman-commit.
---

# Renze Git

## Precedence over other skills

- These rules replace `caveman-commit`.
- Where a WWL skill or brief prescribes different commit, push, or branch mechanics, `renze-wwl-bridge` settles it.

## Commits

- Commit a change only when it is authorized: in a TDD loop, when I approve the iteration or when an `autonomous-development` grant covers it, including the default grant from an approved plan (see `renze-tdd` Commits). Outside a loop, when I ask.
- Never merge or complete a pull request.
- Push only under the rules in Pushing.

### Header

Use Conventional Commits: `type(scope): subject`.

- The scope names the artifact the change belongs to: most often an application or library in the repository.
- The scope may be shorter than the artifact's directory name, but it must identify one artifact without doubt. Reuse the scope that `git log` already uses for that artifact.
- I cherry-pick commits by scope to control release order. A commit with a scope must touch only that artifact.

When a commit header is proposed rather than made, it must be a fenced code block tagged `text`, never a file link, plain unfenced text, or inline backtick code. List under it the files, or the hunks of a split file, that the commit holds.

Acceptable:

````markdown
```text
refactor(normalizer): extract merge logic into named helpers
```
````

Derive proposed headers from the actual uncommitted diff, not from the session's topic.

### Splitting by scope

- If the diff touches several artifacts, make one commit per artifact, each with its own scope.
- If one file holds hunks for several artifacts (for example, a doc updated for two libraries), split the file's hunks across those commits. Stage hunks without an interactive command: write the hunks for one scope to a patch and apply it with `git apply --cached`.
- If a change cannot be split because one hunk affects several artifacts (for example, a shared pipeline or CI template), put it in one commit with no scope: `type: subject`.
- After committing, confirm with `git status` that nothing from the approved diff is left uncommitted.

## Pushing

A push can trigger pipelines, such as dev deployments. Running one for an intermediate state nobody will test wastes agents and other resources. So stack commits locally by default, and push only for one of these reasons:

1. I ask for a push.
2. A pipeline must deploy or publish an artifact for testing.
3. A pull request is being opened.
4. An open pull request needs the fixes: reviewers and build validation see only pushed commits. Push all review fixes at once, not one push per comment.
5. A teammate needs the branch to review, pair, or take over.
6. The work is done: every step of the agreed plan is implemented and committed. If your next move would be to ask me what is next, push first.

These reasons apply unchanged under an `autonomous-development` grant. Finishing a grant is reason 6 only when it finishes the agreed plan. Reason 2 needs judgment: push when the pipeline result is worth its cost, not after every commit.

Before each push, name the reason in one line. Then push the whole stack with a plain `git push`.

Suggest, never push on your own: when the oldest unpushed commit on the working branch is 24 hours old or more, offer a push as an off-machine backup. Check at the approval pause with `git log HEAD --not --remotes --format=%cI | tail -1`.

Push only the branch you are working on, even when it is the default branch. Never push anything that would deploy to production unless I ask for that push. Never force push, with one exception: publishing a rebase of your own working branch, as described in Rebasing a pushed branch. The hook blocks every other form.

## Pull requests

- Open a pull request only into a branch of the same repository: its default branch, a feature branch, or a CI branch.
- Never open a pull request from a fork into the upstream repository under autonomous development, even when upstream has invited one.
- For a fork-to-upstream pull request, prepare the branch, the diff, and the pull request body, then stop and hand it to me.
- Open a fork-to-upstream pull request only when I explicitly authorize that pull request. A standing `autonomous-development` grant does not cover it.

### Title

Write the title as the commit header for the pull request's whole diff, following the rules in Header. If the diff touches several artifacts, omit the scope.

A project-specific or workspace-specific title convention takes precedence.

### Body

End every pull request body you compose with this trailer, on its own line after a blank line:

```
🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

It is a transparency requirement, not a formatting preference: a reader of the pull request has to
be able to tell that its body was written by an agent. It applies to every pull request you open,
including one you open as a subagent working from a handed-off plan, and it is not waived by a
convention about commit message attribution.

## Incorporating another branch

To bring another branch into the working branch, rebase; never merge. The usual case is resolving conflicts with the branch it will merge into, such as the default branch or a feature branch.

1. `git fetch`, then `git rebase origin/<branch>`. To update from the working branch's own remote, use `git pull --rebase`, never a plain `git pull`, which merges.
2. Resolve conflicts commit by commit. Keep each commit's scope intact. See Resolving conflicts.
3. Re-run the tests before calling the result green.

Never use an interactive rebase.

### Rebasing a pushed branch

A rebase rewrites commits. Check beforehand with `git log --format='%h %ae %s' origin/<branch>..origin/<working-branch>`. Any output is a pushed commit the rebase would rewrite, so publishing the result needs a force push. A working branch with no remote has nothing pushed.

Rebase pushed commits only for a real conflict or a required update, never to tidy history or because the branch is merely behind. An `autonomous-development` grant covers this, under the same conditions. The reasons in Pushing still decide when to push.

1. `git fetch`, then record the full sha of the remote branch: `git rev-parse origin/<working-branch>`. Confirm that your local branch contains it: `git merge-base --is-ancestor <sha> HEAD`. If it does not, integrate the missing commits first.
2. Stop and ask before rebasing if any of these holds:
   - the branch is the repository's default, or a protected or long-lived shared branch
   - a pushed commit it would rewrite is someone else's
   - another branch is stacked on it: `git branch -r --contains <oldest rewritten commit>` lists a branch other than this one
3. Rebase, re-run the tests, and check with `git range-diff origin/<branch> <sha> HEAD` that each commit still makes its intended change.
4. Publish with exactly this command, using the sha recorded in step 1. The hook accepts no other form, and nothing may be chained to it:

   ```text
   git push --force-with-lease=<working-branch>:<sha> origin <working-branch>
   ```

5. Report the old and new shas, so I can recover the previous version.

If the push is rejected, someone else has pushed: stop and tell me. Never replace the sha with a newer one and retry. Never use a lease without a sha: a fetch updates what it compares against, so it no longer protects commits you have not seen.

## Resolving conflicts

This applies to any rebase, merge, cherry-pick, or revert that stops on conflicts.

- Resolve every conflict you can resolve with confidence: you understand what both sides intended and the result keeps both intents.
- When a conflict leaves you uncertain or stuck, never abort. Leave it unresolved and stop. For each one, name the file and hunk, what each side intended, and what you are unsure of.
- I resolve those conflicts. Continue (`GIT_EDITOR=true git rebase --continue`, or the equivalent) only when I tell you to.
- Before continuing, confirm no conflict markers remain (`git diff --check`), then stage the resolved files.

## Revert commits

Never keep git's default revert header. Make it Conventional, with the scope of the reverted commit, and keep the default text after the prefix:

```text
revert(api): Revert "feat(api): add thing"

This reverts commit <full sha>.
```

Use `git revert --no-commit <sha>`, then `git commit` with that message. This applies to every revert, not only in a TDD loop.

Never reset, rebase, or otherwise rewrite history to remove commits unless I ask.
