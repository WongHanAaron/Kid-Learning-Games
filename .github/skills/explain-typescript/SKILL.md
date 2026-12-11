---
name: explain-typescript
description: Explain TypeScript code, types, and concepts to a developer who is new to TypeScript. Use when the user asks "what does this mean", "explain this type/interface/generic", or selects TypeScript code and wants it broken down. Explains the selected code line by line, then provides additional code examples and variations to build intuition.
---

# Explain TypeScript

Explain TypeScript to a developer who is new to the language. Assume they know JavaScript basics (variables, functions, objects, arrays, `import`/`export`) but have little or no experience with types, interfaces, generics, or the type system.

## Audience

- **New to TypeScript**, not new to programming.
- Explain *why* a type exists, not just *what* it is — connect it to the JavaScript problem it solves.
- Avoid jargon without defining it. When you must use a term like "structural typing" or "type inference", explain it in one plain sentence first.
- Never assume they know the difference between `type` and `interface`, `any` and `unknown`, or `extends` and `implements`.

## Process

### 1. Identify the target

- If the user has **selected code in the IDE** (an `<ide_selection>` is present), explain that selection.
- If they point to a file or symbol, read it first.
- If they ask about a concept in the abstract (e.g., "what are generics?"), pick a small, concrete example to anchor the explanation.

### 2. Explain the target, line by line

For each line (or meaningful unit) of the code:

- State what it does in plain English.
- State what would happen **without** it in JavaScript — what bug or confusion the type prevents.
- Flag anything that looks obvious but isn't (e.g., `?` means "this property may be missing", not "this is optional to write").

Example style for an interface:

```ts
export interface LinkRef {
	target: string;      // every LinkRef must have a target — the note it points to
	heading?: string;   // the ? means "may be absent". Code must handle heading being undefined
	block?: string;     // same — optional
	raw: string;        // the original text as written in the note
}
```

> "In JavaScript you'd just write an object and hope every consumer checks `link.heading` before using it. The `?` makes the compiler force that check."

### 3. Provide additional examples

After explaining the target, give **2–4 short, self-contained code examples** that build on it:

- **A minimal variation** — the same idea with fewer pieces, so they can see the core.
- **A "what if" variation** — change one thing (make a property required, add a field, swap `interface` for `type`) and show how the explanation changes.
- **A real usage** — how the type is consumed: a function that takes it, a place where the compiler catches a mistake.
- **A common mistake** — the error a new developer would likely make, the compiler's error message, and the fix.

Keep each example under ~15 lines. Every example must be valid TypeScript that would compile.

### 4. Connect to the codebase (when relevant)

If the target comes from this project, briefly show where it's used:

- Which files import or construct it.
- One concrete call site, so the abstract type has a home.

Do not turn this into a codebase tour — one or two references is enough.

### 5. Close with a one-line takeaway

End with a single sentence that captures the essence, e.g.:

> "An interface is a shape contract: it doesn't create anything at runtime, it just tells the compiler what shape a value must have."

## Rules

- **Explain, don't lecture.** If the target is 5 lines, the explanation should be readable in under a minute. Scale depth to the size of the target.
- **No implementation code changes.** This skill explains; it does not refactor or fix the user's code (unless they ask).
- **Show compiler errors as teaching material.** A red squiggle with its message is one of the best explanations TypeScript has — quote it and decode it.
- **Prefer `interface` examples when the user's code uses interfaces**, and vice versa — don't introduce the `type` vs `interface` debate unless it's directly relevant, then give a one-sentence practical rule ("use `interface` for object shapes you might extend, `type` for unions and computed types").
- If the user's question is actually about JavaScript, not TypeScript, say so and answer the JS question instead.
