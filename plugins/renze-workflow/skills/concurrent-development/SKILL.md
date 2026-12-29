---
name: concurrent-development
description: How to run several streams of my work at once over a coherent issue set -- partitioning the set so agents cannot collide, computing the batch, the plan-then-dispatch cadence, and the workspace context that carries it across sessions and machines. WHEN: I name a coherent set of issues to work ("work the VaultUnlocked issues", "work the secret-removal cards"); choosing what to dispatch next, or how many agents to run; writing a brief for a subagent that owns a repository; deciding where a fact goes among a workspace CLAUDE.md, its plans, and its issues; retiring context whose work merged; a failure recurred that a written rule was supposed to prevent. Not for a single stream in a single repository -- that is `autonomous-development` alone.
---

# Concurrent Development

This skill decides **what to dispatch and where the workspace keeps its context**. `autonomous-development` decides **how a dispatched grant runs**. Never restate its rules here; brief them into the subagent instead.

## The coherent set

A coherent set is the issues that share one release goal or one remediation program, across however many repositories that takes. One set is a release chain: an API, the provider that implements it, its consumers, and the libraries they extract. Another is a remediation program: the same defect in each application that carries it.

I choose the set. Ask for it when I name a program without listing its issues, and never widen it. Exclude every issue that does not move the set's goal, however worthwhile it is on its own. Research and cleanup cost attention and move nothing.

## The partition

**One agent per repository. Never two agents in one repository at once.** The unit is the repository because that is the unit two agents writing at once corrupt: one working tree, one index, one branch checked out.

Before dispatching a batch, name the repository of every issue in it. Two issues in one repository go in different batches, in the order their links give.

Two issues in different repositories still conflict when one changes a contract the other consumes. Those go in order, not in parallel. The recorded dependency decides that, not the partition.

Change sizing is a separate question from the partition. Inside one repository, one pull request per unit of cutover -- one issue, one application, one processor -- and never one pull request for the fleet. Each merge is a production change that must be verifiable and abandonable on its own.

## The batch

1. Take the order from whatever the tracker records as a dependency between issues -- a blocked-by link, a predecessor, a milestone chain. That record is authoritative. A plan is not.
2. Where the set records no dependencies, every issue in it is unblocked. A remediation program that repeats one fix across many applications records few; a release chain records many. Do not invent an order the tracker does not carry, and do not assume one exists.
3. An issue is ready when it is in the set, nothing blocks it, and its repository holds no running agent.
4. The batch is at most one ready issue per repository. There is no further sizing judgment to make.
5. Record the batch, its date, and the issue and pull request number of each item in the volatile tier.

Keep one stream for myself when I say so, and name it in the record as the main thread. It is not part of the batch and no subagent takes it.

## The cadence

1. Present one plan, for one issue or one short chain of issues inside one repository.
2. Wait. My approval grants the dispatch (`autonomous-development` The grant).
3. Dispatch one subagent. Brief it per `autonomous-development` Subagents, plus the rules below.
4. Write the next plan while it runs. Do not idle waiting for a report.
5. Relay each report, and everything only I can do.

Every plan and every procedure carries two sections, whatever they are labeled: what the subagent must stop and come back for, and what adjacent work it must not take. Label them **Needs you** and **Not in this plan** unless the workspace already uses other names. When there is nothing to stop for, say so explicitly rather than omitting the section.

Brief every subagent with these, on top of its grant:

- It owns one named repository and touches no other.
- It never merges.
- It never force-pushes.
- It changes no secret and no repository setting the plan does not name.
- It stops and reports at anything the plan lists under Needs you.

## Plan or procedure

Two shapes carry the work to a subagent. The repetition in the set chooses between them, not taste.

- **A plan per issue**, when each issue is different work. It is disposable: it is written, approved, dispatched, and deleted when its pull request merges.
- **A procedure per work type**, when the set repeats one piece of work across many targets. It is durable: it is written once, named in every brief, and corrected each time a run teaches something. Its failure-mode table is the thing that compounds.

A set can need both. Where a procedure exists, the plan for an issue names it rather than restating it, and says only what is particular to that target.

Correct a procedure in place. When a run changes how a step is done, rewrite that step; never leave the old way standing beside the new one.

## Separate the need from the prescription

An issue drafted by an agent prescribes designs I never asked for. When planning an issue, separate the need it states from the design it prescribes. Implement the need. Put the design to me as an open question, and never implement it as settled.

## Workspace context

A concurrent set outlives the session that started it. Its context lives in three tiers, each with one owner. The names of the files are the workspace's to choose; the tiers are not.

| Tier | Holds | Typically |
| --- | --- | --- |
| Standing | What stays true: the repository map, the roles each repository plays, the conventions, the build and test commands, the procedures | The workspace `CLAUDE.md`, and a procedure file per work type |
| Volatile | What is true today: the current batch, each issue's plan, facts gathered, open decisions, the failure ledger | A tracked directory beside it |
| Decided | Why a thing is the way it is | The issue that governs it |

- Write a fact in exactly one tier. A fact restated in two tiers goes stale in one, and the stale copy is the one that gets read.
- Link to a decision; never restate it. The issue is the record.
- Track the workspace context in version control even when the workspace holds no code. Without it there are no diffs to read and no past state to recover, which is exactly what a later correction needs.
- **Commit and push a context change in the same turn you make it**, when the workspace carries no build and no consumers. This is an exception to `renze-git` Pushing, and it does not extend to the component repositories.
- When I work the set from more than one machine, the volatile tier also records what is on each machine and unpushed. Work that is only on one machine's disk is work the other machine does not have.
- Retire context the moment its work merges: delete its plan, drop it from the batch record, and correct every passage that still calls it pending. Keep only what stays true. A procedure is corrected, not retired.
- Start a session by reading the volatile tier.

## Recorded failures

A rule that exists only as prose will be broken, and across a concurrent set it is broken once per agent. Keep a ledger in the volatile tier of every failure that recurred, or that nothing checks.

Fix each at the highest tier it reaches:

1. **A default.** The failure needs an explicit act to happen at all.
2. **A gate** that fails the run: a required status check, a pipeline step, a hook.
3. **Prose.** The fallback, and the weakest.

Read the ledger before handing off a plan, and carry anything in it that touches that plan. When a failure in the ledger happens again, escalate it a tier or record why you cannot. Never answer a recurrence by restating the rule.

## When this does not apply

- One stream in one repository: follow `autonomous-development` alone.
- A set I have not named: ask for it rather than assembling one.
