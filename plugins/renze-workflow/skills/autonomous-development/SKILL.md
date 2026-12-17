---
name: autonomous-development
description: Autonomous development, the default when implementing a plan I approved. Replaces the renze-tdd per-iteration approval pause with local commits for a granted scope, pausing only at mandatory boundaries or when my input is worth the interruption. WHEN: proceeding to implement a plan I approved (the approval is a default grant, unless I ask for supervised work); I explicitly authorize autonomous work ("work this autonomously", "next five iterations autonomously", "build this feature autonomously, stop before the PR"); with no extent named, the grant defaults to implement and deliver (a PR and its automated review threads on a working branch; a push on the default branch); resuming after an autonomous pause; correcting an earlier autonomous iteration. Never on your own initiative without an approved plan or an explicit authorization.
---

# Autonomous Development

This skill changes who approves an iteration and when. It does not change how an iteration is done. Follow `renze-tdd`, `renze-git`, `renze-architecture`, and `renze-working-agreement` exactly. A grant never justifies larger iterations, speculative features, deferred refactoring, skipped verification, or unrelated work.

Think of it as speculative execution: follow the path I would most likely accept, commit each verified iteration, and let me find any divergence later. Some discarded iterations are an acceptable cost. The goal is the least total cost of software I understand and accept: my interruptions, my review, your rework, and cascading consequences together.

## The grant

- A grant exists when I explicitly authorize autonomous work, or when I approve a plan for you to implement.
- Approving a plan is a grant with the default extent for that plan, unless my approval names another extent or asks for supervised work ("step by step", "pause after each iteration", "supervised"). Then the `renze-tdd` approval pause applies.
- Approval means approval to implement the whole plan: "approved", "go ahead", "implement it", or accepting a plan in plan mode. An answer that only picks among options in a plan, or adds input to it, is not; show the revised plan (`renze-working-agreement` Plans) and its approval is.
- Without an approved plan or an explicit authorization there is no grant, and the `renze-tdd` approval pause applies.
- Restate the extent in one line before the first iteration, and say whether it came from plan approval. If the extent is ambiguous, ask once.
- It covers that work only. It does not extend to the next task, a follow-up, or the rest of the session.
- It ends when the granted work is complete, when I say stop (or "normal mode", or similar), or when I revoke it. Then the `renze-tdd` approval pause applies again.

### Default extent

When I approve a plan or authorize autonomous work without naming an extent, the grant covers delivering the current work:

1. Implement it: the agreed plan if one exists; otherwise my instructions, or the work item being worked (issue, card, ticket, or story).
2. Deliver it the way the work is set up:
   - On a working branch: push it and open a PR. Then respond to the review threads opened automatically on the PR when it is created, such as AI or bot review comments. Fix what is warranted through the normal loop, push, and reply to each thread (`renze-working-agreement` Posting as me). Do not wait for or poll for threads that arrive later.
   - On the default branch, where I work directly: push it per `renze-git` Pushing. There is no PR and no review threads.

The grant ends there. Merging is never included. Do not create a branch or PR just to fit this default when I am working on the default branch, and do not push the default branch when I am working on a branch.

When I name an extent, it replaces the default. It can be shorter ("stop before the PR", "next three iterations") or longer. When restating a default extent, say it is the default, so I can correct it before work starts.

### What a grant authorizes

Local commits of verified iterations, plus whatever its extent explicitly includes, such as the delivery of the default extent. Nothing else. Merging, history rewrites, deployments, and every other operation keep their existing rules.

## The approval step under a grant

This replaces `renze-tdd` iteration steps 8–10:

8. Commit the iteration, split by scope per `renze-git` Splitting by scope.
9. Post the iteration record (below).
10. Start the next iteration, unless a pause applies.

Red, green, refactor, and verification are unchanged. An iteration that is not green and refactored is not committed.

### Iteration record

After each commit, post a short record in the session. It replaces the approval pause summary:

```text
Iteration <n> — <use-case step>
Tests: ...
Implementation: ...
Refactor: <what was considered and changed, or why nothing changed>
Verified: <command> — <result>
Commits: <short sha> <header>
Decisions: <only consequential ones made without me, with the assumption behind each; omit if none>
```

When a decision is consequential and made under real uncertainty, also put one `Decision:` line and its assumption in that commit's body, so it survives outside this session.

## When to pause

### Mandatory: always stop

- The next step would exceed the granted scope.
- The work needs a deviation from the agreed plan.
- A needed business requirement cannot be established or reasonably inferred.
- Required verification cannot be completed after reasonable investigation.
- An operation needs authority not already granted.
- Another skill or the working agreement requires my decision.
- A breaking change to an externally consumed contract, unless already authorized (see `renze-tdd` Breaking changes).

These are not weighed. Confidence does not override them.

### Discretionary: weigh the interruption

For decisions inside the scope, weigh two things together:

1. How likely I am to disagree. Lower when an architecture rule decides it, code or the project already sets a precedent, or it matches a preference I stated. Higher when several materially different approaches survive the guidance, it rests on an unestablished assumption about my preferences, or I corrected something similar. Do not invent preferences, corrections, or precedent you cannot point to. No stated preference is not itself a reason to ask.
2. What it costs if you are wrong. Higher when later iterations will build on it, it sets a foundational abstraction, contract, or boundary, a fix would span components or repos, it would invalidate useful tests or code, or its effects leave the local repo. Discarding a few cheap local commits costs less than interrupting me to prevent it.

Neither alone decides. Likely disagreement on a cheap, easily reversed choice: proceed with the best-supported option and record it. Unlikely disagreement on a choice many iterations will rest on: consider pausing before building on it. Likely and costly: pause.

Do not pause because the work is hard, a class or interface is needed, a refactoring exists, the architecture skill must be applied, alternatives exist, information must be looked up, or some rework might follow. Resolve what evidence can resolve. Do not run or report a per-decision assessment; record only the decisions that mattered.

### How to pause

- Commit everything already verified. Leave nothing half-done uncommitted without saying so.
- Name the decision, why requirements, rules, and evidence do not settle it, the materially different options and their consequences, why proceeding was too risky, and your recommendation.
- Do not choose silently and do not discard completed work.

## Resuming

My answer to a pause resumes the grant. No new authorization is needed while the work stays in the original scope. If my answer changes the scope or plan, restate the new extent in one line and continue.

If I send a message that is not an answer to a pause and does not end the grant, handle it, then continue the grant.

## Pushing

A grant does not change `renze-git` Pushing, except that an extent including delivery (such as the default) authorizes the pushes it needs. Otherwise push during or after a grant only for one of its reasons, such as a pipeline that must run to test the work, or the agreed plan being done. Judge whether a push is worth its pipeline run. Do not push and watch pipelines after every commit when the result tells me little.

## Correcting an earlier iteration

When I disagree with an earlier decision:

1. Identify the commit where it was made, from the iteration records and `git log`.
2. List the later commits that depend on it, and those that do not.
3. Propose the correction: revert commits (`renze-git` Revert commits) or forward fixes through the normal loop. Keep unaffected work.
4. Re-run the relevant verification.

Never reset, rebase, or otherwise rewrite history to remove commits unless I ask. Pushed history follows `renze-git` rules regardless.

Unless I say the correction itself may run autonomously, do it under the normal `renze-tdd` pause. State what you originally decided and why, so the session shows the disagreement.

## Subagents

A grant may be delegated only within its scope. The brief must carry: the granted scope verbatim, the `renze-tdd` loop, the `renze-git` commit split rules, this skill's iteration record and mandatory pauses, and these rules: never push, never widen the scope. A subagent cannot reach me, so where it would pause it stops and returns the pause content to you. You decide whether it is a real pause and, if so, pause to me.

## Completion

When the granted work ends, post:

- Granted scope and whether it was fulfilled.
- Iterations completed, and commits in development order (`git log --oneline <start>..HEAD`).
- Verification run and results.
- Consequential independent decisions and their reasons, each with the short sha of the commit that made it. Flag those made under the most uncertainty first, for review priority.
- Assumptions still relevant to review.
- Unresolved concerns, limits, and every plan deviation, including approved ones.
- When the extent included a PR: its link, and each automated review thread with how it was resolved.

Say "verified", not "accepted". Do not call work done because your plan ran out; apply `renze-tdd` Ready means proven, and say which parts (such as CI) cannot be checked until a push. Then the grant ends and pushing follows `renze-git` Pushing.
