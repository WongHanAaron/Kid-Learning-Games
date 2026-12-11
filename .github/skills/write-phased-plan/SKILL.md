---
name: write-phased-plan
description: Write a phased implementation plan after a discuss-design decision and a write-implementation-design spec exist. Use when the user asks for a phased plan, a build order, or how to sequence the implementation of an approved feature. Creates specs/{slug}/002-phased-plan.md starting with Phase 0 feasibility spike tests, then ground-up phases that resolve uncertainty early with cumulative testing.
---

# Write Phased Plan

Turn an approved implementation design into a **phased build plan** that de-risks the work: unknowns are verified first with disposable spike tests, then the feature is built ground-up, phase by phase, with tests that make uncertainty certain early or escalate it to the developer.

## Preconditions

- `specs/{slug}/001-implementation-design.md` must exist and reflect an approved `discuss-design` decision. If it is missing or stale, stop and point the user to `discuss-design` / `write-implementation-design` first.
- Read the implementation design fully before planning. The phases must cover everything it specifies — folder structure, classes, flows, UI stories.

## Step 1 — Extract the unknowns

From the implementation design (and the design discussion's open risks), list every item whose **feasibility or behavior is not yet certain**:

- "Can we even do X?" questions (API limits, platform capabilities, library behavior, Obsidian API surface).
- Risky integrations (serialization formats, IPC/communication, external services).
- Uncertain UI interactions (can a menu item open this kind of modal? does this rendering work in the target environment?).

Each unknown becomes one **Phase 0 spike test**. If there are genuinely no unknowns, say so explicitly and make Phase 0 a no-op with a one-line justification — do not invent spikes.

## Step 2 — Write `specs/{slug}/002-phased-plan.md`

Use this structure:

```markdown
# Phased Plan: {Feature Name}

> Slug: `{slug}`
> Source: `001-implementation-design.md`

## Phase 0 — Feasibility spikes

{One spike per unknown. For each:}

### Spike {n}: {unknown, one line}

- **Question:** {what must be true for the implementation to proceed}
- **Spike test:** {the minimal test to run — file location, what it does}
- **Asserts:** {the concrete assertion that proves feasibility}
- **If it fails:** {what that failure means}

**Phase 0 exit rule:**
- **All spikes pass** → delete ALL spike tests, record the results in
  "Closed decisions & learnings" below, and proceed to Phase 1.
- **Any spike fails** → STOP. Do not proceed. Present the developer a list
  of options, e.g.:
  1. {alternative approach that avoids the failed capability}
  2. {reduce scope: drop or defer the affected part of the feature}
  3. {re-run discuss-design with the new constraint}
  4. {accept the risk and proceed anyway — requires explicit sign-off}

## Phase 1..N — Build

{Ordered phases. General rules, in priority order:}
{1. Ground up: each phase builds only on what earlier phases delivered.
 2. Uncertain aspects first: within the build, sequence so the riskiest
    remaining work happens earliest, one step at a time.
 3. Every phase ships with sufficient tests to make its uncertainties
    certain — or the uncertainty is escalated to the developer.
 4. A phase is done when its exit criteria pass; no phase starts with the
    previous one red.}

### Phase {n}: {name}

- **Goal:** {one line}
- **Depends on:** {earlier phases}
- **Tasks:**
  - {concrete task, naming files/classes from the implementation design}
- **Tests:**
  - {test file(s) and what they assert}
- **Exit criteria:** {observable condition that means the phase is done}
- **Uncertainty check:** {if this phase touches a formerly-uncertain area:
  what the tests prove, and what to escalate if they can't}

## Closed decisions & learnings

- {date/phase}: {decision closed, with the evidence — e.g. "Phase 0 spike 2
  proved menu items can open modals; using API X"}
- {updated after Phase 0 and after any phase that resolves an uncertainty}

## Escalation log

- {any uncertainty that could not be resolved by tests, with the question
  posed to the developer and the answer given}
```

## Phase ordering patterns

Use the examples below to inform how you sequence phases for a new feature. They illustrate the *shape* of a good plan — which kind of work belongs in which phase, how uncertainty is ordered, and how tests accumulate. **Adapt the pattern to the feature being planned; do not copy these phases verbatim.** The phase names, counts, and content must come from the feature's own implementation design.

### Backend / data flows

Build from the ground up, innermost dependency first, each layer with strong tests before the next:

1. **Minimum components** for the flow (skeleton classes, wiring, no real logic)
2. **Data models** (the defined shapes that everything else serializes)
3. **Parsing and serialization** (round-trip tests: model → bytes/string → model)
4. **The communication protocol / transfer** (the actual movement of information between the components)
5. **Full end-to-end** (the complete flow, tested as a whole)

**Example — serialization communication with defined data models, where the transfer of information is uncertain:**

- **Phase 0:** spike test asserting a successful transfer of information. Pass → delete the spike, record learnings.
- **Phase 1:** minimum components for the communication flow.
- **Phase 2:** the data models.
- **Phase 3:** parsing and serialization (round-trip tests).
- **Phase 4:** the communication protocol and the transfer of information.
- **Phase 5:** the full end-to-end solution.

*What this example demonstrates:* the uncertain transfer is spiked in Phase 0; the build then proceeds dependency-first (skeleton → models → (de)serialization → transfer → e2e), so each phase's tests run against real, tested lower layers.

### UI / interaction flows

Two rules:

1. **Spike first** for any open or unsure UI interaction, architecture, or rendering (Phase 0).
2. **One cumulative E2E test.** Start a single E2E test for the interaction flow in the first UI phase, and **extend that same test in every later phase** so it reaches one step further into the flow. The test is the progress marker: it always asserts everything the previous phase proved, plus the new step.

**Example — a menu-bar item that opens a modal to add items to a list, where the list backend is low-risk (deferred) but the menu-item → modal interaction is uncertain:**

- **Phase 0:** spike test asserting (a) menu items are customizable and (b) a menu item can open a modal. Pass → delete the spike, record learnings.
- **Phase 1:** add the menu-bar item. E2E test asserts the menu-bar item was added.
- **Phase 2:** add the click handler, verified by development console logging. Update the E2E test to assert the item was added **and** the log was written on click.
- **Phase 3:** open a blank modal from the click. Update the E2E test to also assert a blank modal opens.
- **Phase 4:** show a stub list of items in the modal. Update the E2E test to also assert the modal contains the stub list.
- **Phase 5:** source the real list from the backend. Update the E2E test to assert the correctly sourced list.

*What this example demonstrates:* the uncertain interaction is spiked in Phase 0; the low-risk backend is deliberately deferred to the last phase; each phase adds exactly one step to the interaction, and the single E2E test grows cumulatively (item exists → click logged → modal opens → stub list → real list) so regression of earlier steps is caught by the same test.

## Rules

- **Plan only.** This skill writes `002-phased-plan.md`; it does not implement phases or write spike tests.
- **Spike tests are disposable.** They exist to answer a question, are deleted on success, and their value lives in "Closed decisions & learnings".
- **E2E tests are cumulative.** One test grows with the feature; never replace it with a new one that forgets earlier assertions.
- **One uncertainty per step.** A phase that bundles two uncertain items is too big — split it, or escalate.
- **Examples inform, they don't dictate.** The phase ordering examples are reference shapes for judging sequencing; the plan's phases must be derived from the feature's own design and unknowns.
- **Failed Phase 0 is a hard stop.** The plan must never sequence real work behind an unverified assumption.
- **Keep the plan in sync.** When a phase closes an uncertainty or a spike changes the design, update this document (and `001-implementation-design.md` if the design itself changed) in the same change.
- After writing the plan, summarize: slug, number of spikes, number of phases, and which uncertainties are covered by which phase.
