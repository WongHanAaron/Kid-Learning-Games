---
name: implement
description: Implement an approved phased plan phase by phase. Use after discuss-design, write-implementation-design, and write-phased-plan when the user asks to implement the plan or a phase of it. Executes each phase, verifies lint/unit/e2e tests, marks the phase complete in the phased plan, and commits as phase{n}:{short-kebab-description}.
---

# Implement

Execute `specs/{slug}/002-phased-plan.md` phase by phase, automatically, until the plan is complete or a phase cannot pass its gates.

## Preconditions

- `specs/{slug}/001-implementation-design.md` and `specs/{slug}/002-phased-plan.md` must exist. If missing, stop and point the user to `write-implementation-design` / `write-phased-plan`.
- Read the **entire** phased plan and implementation design before writing any code.
- Read `AGENTS.md` — it defines this project's architecture boundaries, test layers, and safety rules, and it takes precedence over anything in this skill.

## The loop

For each phase, in order:

### 1. Implement the phase

- Do **only** what the phase's tasks specify. No scope creep into later phases, no refactoring unrelated code.
- Follow the implementation design: the folder structure, class responsibilities, and call relationships defined there.
- Follow TypeScript and Obsidian plugin best practices:
  - **Core boundary:** parsing, anchoring, study logic, and scheduling must not import `obsidian` — keep them in `src/core/` so they are unit-testable without Obsidian. Only `src/obsidian/` (and `main.ts`) may import `obsidian`.
  - **UI:** host-bound UI lives in `src/obsidian/ui/` (shared) and
    `src/obsidian/views/<feature>/` (one folder per view); see the design's folder structure.
  - `src/main.ts` is lifecycle only (`onload`/`onunload`, `register*` calls); delegate feature logic to modules.
  - One file, one responsibility; split files past ~200–300 lines.
  - Strict typing: no `any` unless the Obsidian API forces it (then wrap it at the boundary). Prefer `unknown` over `any`.
  - Register event listeners and commands with `this.registerEvent` / `this.register` so `onunload` cleans up.
  - Write the phase's tests **as specified in the plan** — for UI phases, extend the single cumulative E2E test; never replace it or drop earlier assertions.
  - E2E tests must assert on actual file/DOM state, not on success messages or screenshots.
  - Never bypass the interaction under test by calling its internal function directly — drive it through the real command/UI path.

### 2. Run the gates

Run, in order, from the repo root:

```
npm run build     # tsc typecheck + production bundle
npm run lint      # ESLint incl. obsidianmd rules
npm test          # Vitest unit tests
npm run e2e       # headless Playwright suite
```

- **All four must pass.** A gate fails on any error, not just warnings.
- If a gate fails: diagnose and fix, then re-run **from the first failing gate** (earlier gates may have been broken by the fix).
- Fix only what the phase introduced or what the phase's tests require. Do not "fix" pre-existing failures by deleting or skipping tests — stop and report instead.
- If a test fails and you are unable to resolve it after 5 attempts, stop and report the failure to the user. Do not continue to the next phase until the gate passes.
- **Safety:** never test against a real personal vault; use the e2e fixture vault or a disposable dev vault. Never enable sync in any test/dev vault.

### 3. Mark the phase complete

- In `specs/{slug}/002-phased-plan.md`, mark the phase done (e.g., `[x]` or a `Status: complete` line on the phase heading) and record any learnings in "Closed decisions & learnings" and escalations in "Escalation log".
- If the phase's work revealed the design was wrong, update `001-implementation-design.md` in the same change.

### 4. Commit

```
git add -A
git commit -m "phase{n}:{short-kebab-description}"
```

- `n` is the phase number from the plan (Phase 0 → `phase0`, Phase 1 → `phase1`, ...).
- The description is a short kebab-case summary of the phase, e.g. `phase1:minimum-communication-components`, `phase3:menu-item-click-handler`.
- Commit only the phase's code, tests, and spec updates. Do not commit unrelated working-tree changes — if the tree has unrelated modifications, stop and ask the user.
- Include the `Co-authored-by: Copilot` trailer per the commit conventions.

### 5. Special handling for Phase 0

- Phase 0 is **spike tests only**: write the spikes, run them, and record results.
- **All spikes pass** → delete all spike test files, update the plan's "Closed decisions & learnings" with what each spike proved, commit as `phase0:feasibility-spikes-verified`, and continue to Phase 1.
- **Any spike fails** → **stop the loop.** Do not delete the failing spike. Update the plan with the failure, then present the developer the options the plan's Phase 0 exit rule lists (alternative approach, reduce scope, re-run discuss-design, accept the risk). Wait for the developer's decision before continuing.

## Stopping conditions

Stop the loop and report when:

- **All phases are complete and committed** — report a summary: phases done, commits made, tests green, and any remaining open items from the plan.
- **A gate cannot be made to pass** after genuine effort (multiple distinct fix attempts) — report which gate, the failure, what was tried, and the options: fix forward, escalate the uncertainty to the developer, or revise the plan.
- **The plan is ambiguous or contradicts the code** — stop and ask, rather than guessing.
- **A safety rule is at risk** (personal vault, sync, dependency change) — dependency changes and migrations require human review; stop and ask.

## Rules

- **One phase per commit.** Never bundle two phases into one commit, and never leave a completed phase uncommitted before starting the next.
- **The plan is the source of truth for order.** If you believe the order is wrong, say so and ask — don't silently reorder.
- **Keep the plan current.** Every phase completion, learning, and escalation is written back to `002-phased-plan.md` before the commit.
- **No silent test weakening.** Never lower an assertion, add a skip, or loosen a timeout to make a gate pass.
- **Progress reporting:** after each phase, give a one-line status (phase, gate results, commit hash) so the user can follow the run.
