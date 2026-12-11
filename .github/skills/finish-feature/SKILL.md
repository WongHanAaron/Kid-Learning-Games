---
name: finish-feature
description: Finish a feature after discuss-design, write-implementation-design, write-phased-plan, and implement are all complete. Use when the user says a feature is done and wants it wrapped up. Deletes the specs/{slug} folder and then invokes write-docs for all code the feature added.
---

# Finish Feature

Wrap up a completed feature: confirm the pipeline finished, capture which code the feature added, delete the now-obsolete `specs/{slug}` folder, and write the permanent implementation docs for the added code via `write-docs`.

## Preconditions

- The full pipeline has run for this feature: `discuss-design` → `write-implementation-design` → `write-phased-plan` → `implement`.
- `specs/{slug}/` exists with `001-implementation-design.md` and `002-phased-plan.md`.
- If the user names a feature but the slug is not obvious, list the folders under `specs/` and ask which one.

## Step 1 — Verify the feature is actually complete

Do not delete anything until these hold:

- **All phases marked complete** in `002-phased-plan.md`. If any phase is unfinished, stop and tell the user to finish it via `implement` first.
- **Gates are green** on the current tree:
  ```
  npm run build && npm run lint && npm test && npm run e2e
  ```
  If a gate fails, stop and report — do not finish a feature on a red tree.
- **No open escalations** in the plan's "Escalation log" that are unresolved. If there are, list them and ask whether to proceed.

## Step 2 — Identify the code this feature added

Build the list of source files the feature introduced or changed, **before** deleting the specs (the design is the reference):

1. Read the **folder structure** in `001-implementation-design.md` — that is the expected set of new/changed files.
2. Confirm against git. `implement` commits one phase per commit named `phase{n}:{short-kebab-description}`. Find the contiguous block of this feature's phase commits (from the first `phase*` commit of the feature through the most recent) and list the files they touched:
   ```
   git log --oneline --grep="^phase[0-9]"
   git diff --name-only <first-phase-commit>^..HEAD
   ```
   If the history contains multiple features' phase commits, narrow the range so it covers only this feature, and confirm the range with the user.
3. Take the **union** of (1) and (2), filtered to source files (e.g. `src/**/*.ts`). This is the set to document.
4. If the two disagree (a file in the design that git never touched, or vice versa), note the discrepancy and resolve it with the user before continuing.

## Step 3 — Delete the specs folder

```
Remove-Item -Recurse -Force specs/{slug}
```

- Delete **only** `specs/{slug}/`. Never touch other spec folders or unrelated files.
- The specs are process artifacts; the permanent record is the code plus the docs written next.

## Step 4 — Write the docs

Invoke the `write-docs` skill for the code identified in Step 2:

- An implementation doc (`docs/implementation/{name}.md`) for each added/changed source file, following the `write-docs` template (responsibilities, why this implementation, SOLID change-triggers).
- Update any reference docs in `docs/` whose behavior this feature changed, and the `docs/` index.
- `write-docs` reads the source first, so the docs reflect the code as implemented — not the design's intent. If the implementation diverged from the design in a way that matters, surface it.

## Step 5 — Report

Summarize: the slug, the files documented, confirmation that `specs/{slug}/` was deleted, and that the gates were green at the start.

## Rules

- **Verify before deleting.** Step 3 never happens before Step 1 passes. The specs are the last copy of the design — deleting them on a red tree or with open escalations loses context.
- **Capture the file list before deleting.** Step 2 must complete (and the list confirmed) before Step 3, so the deletion cannot orphan undocumented code.
- **One feature per run.** If the commit range or design spans multiple features, stop and ask the user to narrow it.
- **Docs come from the code.** The implementation docs describe what the code does now; do not carry forward design assumptions the implementation did not make.
- If the user only wants part of this (e.g. "just delete the specs"), do that part and say which steps were skipped.
