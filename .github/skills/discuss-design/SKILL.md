---
name: discuss-design
description: Facilitate a structured design discussion to weigh the pros and cons of a proposed feature before implementation, producing design artifacts (folder structure, class model, responsibilities, data flow sequence diagrams, control flow). Use when the user wants to explore, evaluate, or debate a feature idea, compare design options, or make a build/don't-build decision.
---

# Design Discussion

Facilitate a structured discussion that weighs the pros and cons of a proposed feature, compares alternatives, and converges on a recommendation. The goal is a shared, well-reasoned decision — not a rubber stamp.

## Process

### 1. Frame the problem

Before evaluating anything, make sure the feature is clearly defined.

- Restate the proposed feature in one or two sentences.
- Identify the **problem it solves** and **who benefits** (end users, maintainers, the codebase itself).
- If the request is vague, use the `ask_user` tool to clarify:
  - What outcome does the user expect?
  - Are there constraints (API compatibility, performance, scope, timeline)?
  - Is this a must-have or a nice-to-have?

### 2. Ground the discussion in the codebase

Inspect the relevant code before weighing options — a design discussion without context produces generic advice.

- Find the modules, data structures, and extension points the feature would touch.
- Note existing patterns the feature should follow (or deliberately break, with justification).
- Identify what already exists that partially solves the problem.

### 3. Enumerate options

Always present **at least two** options, including a "do nothing / defer" option. Typical candidates:

- **Option A — full implementation**: the feature as proposed.
- **Option B — minimal version**: the smallest slice that delivers the core value.
- **Option C — alternative approach**: a different mechanism that solves the same problem (e.g., configuration instead of code, a plugin, reusing an existing subsystem).
- **Option D — defer / don't build**: explicitly consider not doing it, and why that might be the right call.

### 4. Weigh pros and cons

For each option, evaluate:

| Dimension | Questions |
|---|---|
| **Value** | How much does it solve the stated problem? Who benefits and how often? |
| **Cost** | Implementation effort, complexity added, new dependencies, surface area. |
| **Risk** | What can break? Migration/compatibility concerns? Hard-to-reverse decisions? |
| **Maintainability** | Does it make the codebase easier or harder to understand and change later? |
| **Reversibility** | Can this be undone or iterated on cheaply, or is it a one-way door? |

Be concrete: cite specific files, functions, or data flows rather than hand-waving. A pro or con without evidence is a guess — label it as such.

### 5. Produce design artifacts

For the recommended option (and any close alternative worth comparing), produce concrete design artifacts. Use Mermaid diagrams for the visual ones — validate with the Mermaid validator before presenting.

- **Folder structure** — the directory/file layout the feature introduces or modifies. Show new files alongside the existing structure they plug into, with a one-line purpose per entry.
- **Class model** — a Mermaid class diagram of the important classes: their key properties, methods, and relationships (inheritance, composition, dependency). Keep it to the classes that carry the design; omit trivial pass-throughs.
- **Functional/behavioral classes and responsibilities** — for each behavioral class, a short list of its responsibilities (what it does, what it does *not* do). This is where single-responsibility violations and god-classes get caught.
- **Data flow sequence diagram** — one Mermaid sequence diagram **per distinct data flow** (e.g., "note saved", "settings changed", "vault opened"). Show the messages between classes/components in order, including where data is transformed or persisted.
- **Data control flow** — a description (Mermaid flowchart if it helps) of how control moves through the system: entry points, branching decisions, error paths, and where execution returns or hands off. Distinguish it from the data flow: control flow is *who decides what happens next*, data flow is *what information moves where*.

### 6. Surface trade-offs explicitly

- Name the **key trade-off** in one sentence (e.g., "Option B ships faster but forces a rewrite when the full feature is needed").
- Call out any **hidden assumptions** the discussion is relying on.
- Note where reasonable people could disagree, and what evidence would settle it.

### 7. Converge on a recommendation

- Recommend one option with a clear rationale tied to the dimensions above.
- State what would change your mind (falsifiable conditions).
- If the user's input is needed to decide, use the `ask_user` tool with the specific decision points rather than asking open-endedly.

## Output format

End the discussion with a summary in this shape:

```
## Feature: <name>
**Problem:** <one sentence>

### Options considered
- **<Option A>** — <one-line description>
- **<Option B>** — <one-line description>
- ...

### Recommendation
**<Chosen option>** because <2-3 sentence rationale>.

### Design artifacts
- **Folder structure** — <tree of new/changed files with purposes>
- **Class model** — <Mermaid class diagram>
- **Behavioral responsibilities** — <class → responsibilities list>
- **Data flow sequence diagrams** — <one Mermaid sequence diagram per data flow>
- **Data control flow** — <flowchart or description of entry points, decisions, error paths>

### Key trade-off
<one sentence>

### Open questions / risks
- <bullet list>

### Next steps (if proceeding)
- <concrete first actions, e.g., files to touch, tests to add>
```

## Rules

- Do **not** write implementation code during the discussion. The deliverable is the decision and its rationale.
- Do **not** skip the "do nothing" option — it is often the correct answer and forces the value argument to be explicit.
- Keep the discussion proportional to the decision: a small feature needs a short analysis; a one-way architectural door needs a thorough one.
- If the user only wants a quick gut-check rather than a full analysis, say so and give a compact version of the summary.
