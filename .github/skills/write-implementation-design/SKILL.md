---
name: write-implementation-design
description: Write a detailed implementation design spec after a discuss-design has been approved. Use when the user says the design decision is approved and wants the implementation plan written, or asks for an implementation design/spec for a feature. Creates specs/{feature-slug}/001-implementation-design.md with folder structure, class responsibilities, control and sequence diagrams, and UI user stories.
---

# Write Implementation Design

Turn an **approved** design decision (from a `discuss-design`) into a concrete implementation design spec. This skill writes the plan; it does not write the feature code.

## Preconditions

- A design discussion must have produced a recommendation that the user has **approved**. If no approved decision exists in the conversation, stop and ask the user to run/finish the `discuss-design` first — do not invent the decision.
- Carry forward the decision's context: the chosen option, the key trade-off, and any open risks. The spec should read as the natural next step of that discussion.

## Step 1 — Derive the feature slug

- Create a **lower-case kebab-case slug** for the capability being implemented, naming the *capability*, not the feature request.
- Examples: `parsing-datastructures`, `scheduling-state-machine`, `frontmatter-writer`.
- The slug becomes the folder name: `specs/{slug}/`.
- If a slug already exists in `specs/`, confirm with the user whether to update that spec or use a new slug.

## Step 2 — Write `specs/{slug}/001-implementation-design.md`

Create the file with this structure. Be specific: name real files, real classes, real method signatures. A reader should be able to start implementing from this document without re-deriving the design.

```markdown
# Implementation Design: {Feature Name}

> Slug: `{slug}`
> Source decision: {one line naming the approved option and its key trade-off}

## 1. Summary

{2–4 sentences: what will be implemented and the outcome it produces.}

## 2. Folder structure

{Tree of new and modified files, each with a one-line purpose.
Show new files alongside the existing structure they plug into, e.g.:}

src/
  core/
    parse/
      aid.ts            (existing)
      new-module.ts     (new) — {purpose}

## 3. Classes and code to add

{For EACH class/module to add or modify:}

### {ClassName} — `{path/to/file.ts}`

**Responsibility:** {one or two sentences: what it owns and does.}

**Public surface:**

```ts
{the actual interface / class signature — key methods with parameter
and return types. Not full bodies; enough to implement against.}
```

**How other classes call it:**

- `{CallerA}` calls `{method}()` when {trigger} — {what it does with the result}
- `{CallerB}` ...

{Repeat per class. Include dependency direction: who depends on whom,
and what is injected vs constructed.}

## 4. Functional / behavioral flows

{For EACH distinct flow (e.g. "note saved", "settings changed"):}

### Flow: {name}

**Control flow:**

```mermaid
flowchart TD
    {entry point → decisions → outcomes, including error paths}
```

**Sequence:**

```mermaid
sequenceDiagram
    {participants and ordered messages, marking where data is
    transformed or persisted}
```

{Validate every Mermaid diagram with the Mermaid validator before
writing it into the file.}

## 5. UI changes

{If the feature has no UI, write "None." and stop this section.
Otherwise, for EACH user story:}

### Story: {as a {role}, I want {capability}, so that {benefit}}

**Acceptance criteria:**
- {bullet}

**UI:**

```
{ASCII diagram of the screen/panel/interaction state. Label regions,
show the relevant state (e.g. empty, populated, error). One diagram
per meaningful state; note which state it depicts.}
```

## 6. Out of scope

- {explicit list of things the approved decision deferred or excluded}

## 7. Open risks

- {carried forward from the design discussion, with mitigation if known}
```

## Rules

- **No implementation code in the repo.** This skill only writes the spec file (and creates `specs/{slug}/`). The feature code comes later, from the spec.
- **Diagrams must validate.** Run the Mermaid validator on every flowchart and sequence diagram; fix errors before saving.
- **One flow, two diagrams.** Every behavioral flow gets both a control-flow diagram (who decides what happens next, including error paths) and a sequence diagram (what information moves where, in order).
- **ASCII UI diagrams are state snapshots**, not wireframe art: label the regions, show real content placeholders, and caption which state it is.
- **Keep it implementable, not exhaustive.** Method signatures and call relationships are required; full method bodies are not.
- **Update, don't duplicate.** If `001-implementation-design.md` already exists, revise it in place to reflect the current decision. If the decision materially changes the design (not just wording), write the next revision as `002-implementation-design.md` in the same folder and leave the earlier one as history.
- After writing the spec, summarize it in a few lines: slug, file count, flows covered, and the next step (implementation).
