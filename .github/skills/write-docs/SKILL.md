---
name: write-docs
description: Write and update succinct project documentation. Use when the user asks to document a feature, update the docs, or add implementation docs. Maintains README files in docs/ and per-file implementation docs in docs/implementation/ that enforce SOLID principles.
---

# Write Docs

Write and update succinct documentation for this project. Two kinds of docs, two locations:

| Kind | Location | Purpose |
|---|---|---|
| **Reference docs** (READMEs, format specs, guides) | `docs/` | Explain how things work to a reader |
| **Implementation docs** | `docs/implementation/` | One doc per source file: class responsibilities and the reasons its implementation should change (SOLID enforcement) |

## Naming rules

- **All document file names are lower-case kebab-case**: `file-format.md`, `aid-writer.md`, `scheduling-state.md`.
- Never use spaces, camelCase, or underscores in doc file names.
- Implementation docs are named after the source file they document, without the extension: `src/core/parse/aid.ts` → `docs/implementation/aid.md`. If two source files share a base name in different folders, prefix with the nearest folder: `docs/implementation/parse-aid.md`.

## Succinctness rules

- **One idea per paragraph.** If a paragraph needs "and" to join two unrelated ideas, split it.
- **No filler.** Cut "in order to", "it should be noted that", "basically", restatements of the heading.
- **Code over prose.** A 5-line example beats a 5-sentence description. Show the shape, don't narrate it.
- **Length budget:** reference docs aim for under 150 lines; implementation docs aim for under 60 lines. If you exceed it, you are explaining too much — cut.
- **Update, don't append.** When a doc exists, revise it in place. Stale sections are worse than missing ones — delete what no longer applies.

## Reference docs (`docs/`)

- Each topic gets its own file; a `README.md` in `docs/` (or a subfolder) indexes the docs in that folder with a one-line description each.
- Structure: short intro (what and why), then sections. Use tables and short code blocks for formats/contracts.
- When a code change alters documented behavior (file format, settings, CLI flags), **update the affected doc in the same change** — a doc that disagrees with the code is a bug.

## Implementation docs (`docs/implementation/`)

One file per source file that contains a class (or a meaningful module of functions). Each doc follows this exact shape:

```markdown
# <Class or module name>

> Source: `src/<path>.ts`

## Responsibilities

- <one bullet per responsibility, phrased as "owns X" / "does Y">
- <what it deliberately does NOT do, if the boundary matters>

## Why this implementation

- <the design decision behind the current shape, in one line each>

## Reasons to change this class

Document the SOLID pressure points — the conditions under which this class's
implementation should be refactored or split:

- **S — Single Responsibility:** <what second responsibility creeping in would
  justify splitting the class, e.g. "if parsing and validation both grow,
  separate them">
- **O — Open/Closed:** <what new behavior should be extensible without editing
  this class, e.g. "new note types should plug in via <extension point>, not
  new branches here">
- **L — Liskov Substitution:** <what would make a subclass/variant unsafe to
  substitute, if applicable>
- **I — Interface Segregation:** <what consumers need only part of this
  interface, justifying a narrower one>
- **D — Dependency Inversion:** <what concrete dependency should be behind an
  abstraction, e.g. "Obsidian's vault API is injected so core stays testable">

## Change log (optional)

- <date>: <one line on a significant redesign>
```

Rules for implementation docs:

- **The "Reasons to change" section is the point.** It must name *concrete, observable* triggers ("if this file gains a second writer for frontmatter"), not vague ones ("if it gets too big"). If a SOLID principle genuinely doesn't apply, write "N/A — <one-line reason>" rather than padding.
- **Read the source first.** Responsibilities must match the actual code, not the file name's implication. Cite the source path in the blockquote.
- **Keep it current.** After editing a source file, check whether its implementation doc's responsibilities or change-triggers are now wrong; update them in the same change.

## Workflow

1. Determine which docs the request touches (new feature → reference doc + implementation docs for new/changed source files; code change → update existing docs).
2. Read the relevant source files before writing.
3. Write or update the docs, following the shapes above.
4. Verify: file names are kebab-case, locations are correct (`docs/` vs `docs/implementation/`), and every claim matches the current code.
5. If `docs/README.md` indexes the docs, add/update its entry.

## Rules

- Do not create docs for trivial files (re-export barrels, one-line constants) — note the omission in the index instead.
- Do not duplicate content between a reference doc and an implementation doc; link between them.
- Documentation-only changes need no build/test validation, but the claims must still be checked against the code.
