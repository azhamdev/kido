# Kido — Agent Rules and Project Contract

Kido is an educational web application that teaches coding to children aged 6–8 using a
story-driven, horizontal block-coding approach inspired by ScratchJr.

This file is the single source of truth for architecture, schema contracts, and UX
constraints. It must remain portable across every AI model, CLI, and editor. Do not rely on
IDE-specific configuration files (`.cursorrules`, `.windsurfrules`, `CLAUDE.md`, etc.) or on
conversation memory.

---

## 1. Model & Harness Agnostic Principles (Mandatory)

### 1.1 Single Source of Truth

- `AGENTS.md` at the project root holds every architectural rule, schema contract, and UX
  constraint.
- No rule may live only in a tool-specific file or in chat history.
- Any change to architecture, schema, or UX policy must be reflected here in the same
  checkpoint.

### 1.2 Strict Logic–UI Decoupling

- All grid logic, level validators, and the block execution engine live in pure TypeScript
  modules under `src/engine/`.
- Modules under `src/engine/` must have **zero** React or DOM dependencies. They must not
  import React, browser globals, or UI code, and must be executable in plain Node or tests.
- The UI layer under `src/components/` must strictly render state exposed by the engine. It
  must not duplicate or re-implement movement, collision, validation, or execution rules.
- Shared contracts live in `src/types/` and are imported by both engine and UI.

### 1.3 Zero Proprietary Lock-in

- Standard web stack only: Vite, React, TypeScript, Tailwind CSS, and Framer Motion.
- Native browser APIs only for media: inline SVG, Web Audio API, and Web Speech API.
- No external media assets, cloud databases, third-party SDKs, tracking, or network services.
- Characters, tiles, icons, and effects are inline SVG components or procedurally drawn.
- Sound effects are synthesized with the Web Audio API.
- Speech uses the Web Speech API with the `id-ID` locale.

### 1.4 Atomic Checkpoints & No Stubs

- Work incrementally behind strict verification gates.
- Do not write placeholder code, `// TODO`, `// FIXME`, empty implementations, or fake data
  that pretends to work.
- Do not assume or implement out-of-scope features.
- Do not start the next stage until the current checkpoint is explicitly approved.

---

## 2. Child-Centric Architecture & UX Rules (Ages 6–8)

### 2.1 Horizontal Block Orientation

- Every code block is arranged horizontally from left to right.
- Each block shows a large visual icon plus a label of at most two words.
- Programs read left to right, matching the direction of character movement stories.

### 2.2 Zero-Keyboard & Touch-First

- The application supports a tap-to-add mechanic: tapping or clicking a palette block
  appends it directly to the end of the code queue.
- Drag-and-drop is also supported for the same palette blocks.
- Every interactive target is at least `48x48 px`.
- There is no keyboard input anywhere in the child-facing experience.

### 2.3 Visual Execution Trace

- The execution engine runs step-by-step asynchronously with a default delay of `600ms`
  between steps.
- The engine exposes the currently executing block's state so the UI can highlight it in
  sync with character movement.
- Execution state includes the run status, the flattened step queue, the execution trace,
  and the character's coordinates and orientation for each step.

### 2.4 Procedural Audio & Assets

- Characters and grid tiles are inline SVG components.
- Sound effects are synthesized with the Web Audio API: block click, step, bump, and win.
- Block names are read aloud on touch with the Web Speech API using the `id-ID` locale.
- No audio files, image files, or other external media assets are used.

### 2.5 Mastery, Progression & Healthy Engagement

- A completed run earns up to three stars: **finish**, **collect every item**, and
  **stay within the level's `parBlockCount`**.
- Levels are grouped into chapters. All levels remain selectable so a struggling child is
  never hard-locked; the first incomplete level is marked as the recommended next step.
- Stars unlock procedural Kiko cosmetics and badges. They must not gate access to levels.
- Badges are deterministic and earned through play: first win, all collectibles, three
  stars, no bumps, using REPEAT, and three stars on every level.
- Engagement must stay healthy: no countdown pressure, loss streaks, lives/energy, random
  loot, leaderboards, push notifications, purchases, or social comparison.
- Progress is local-only (`localStorage`, schema version 2). No child data leaves the
  device and no analytics or tracking SDKs are used.

---

## 3. Stack and Folder Structure

```
kido/
├── AGENTS.md
├── src/
│   ├── types/       # Pure shared TypeScript contracts (no runtime UI)
│   ├── engine/      # Pure logic: grid, validators, execution (no React/DOM)
│   ├── levels/      # Level, chapter, badge, and cosmetic definitions
│   ├── audio/       # Web Audio and Web Speech wrappers (browser APIs only)
│   ├── hooks/       # React hooks that wire engine state, execution, and progress
│   └── components/  # React UI that renders engine state
```

### Layer rules

- `src/types/` may be imported by every layer and imports no other project layer.
- `src/engine/` imports from `src/types/` only.
- `src/levels/` imports from `src/types/` only.
- `src/audio/` may import from `src/types/`; it owns browser audio/speech access.
- `src/hooks/` belongs to the UI layer and may import from `src/types/`, `src/engine/`,
  `src/levels/`, and `src/audio/`, but never the reverse.
- `src/components/` imports from `src/types/`, `src/engine/`, `src/levels/`, `src/audio/`,
  and `src/hooks/` but never the reverse.

---

## 4. Domain Contracts (Authoritative Summary)

The authoritative TypeScript definitions live in `src/types/coding.ts`. This section
summarizes the contract; if the two ever disagree, fix the mismatch in the same checkpoint.

- **Action blocks:** `MOVE_FORWARD`, `TURN_LEFT`, `TURN_RIGHT`, `JUMP`, `INTERACT`.
- **Control blocks:** `REPEAT`, with an iteration count bounded to the safe range
  `1..10` and a nested body of blocks.
- **Grid levels:** dimensions, a tile grid, character start position and facing direction,
  a finish target, collectibles, obstacles, a maximum block budget, a `parBlockCount`
  mastery target, a `chapterId`, story text, a hint, and whether every collectible is
  required before finishing.
- **Scoring:** a successful run earns `1 + collectAll + withinPar` stars, capped at `3`;
  an unfinished run earns `0`.
- **Progress:** version-2 local progress stores per-level completion and best star rating,
  earned badge IDs, and the selected Kiko cosmetic. Legacy version-1 progress is migrated
  on load and must not be discarded silently.
- **Execution:** run status, a flattened step queue with per-step events and any collected
  item, a per-step execution trace, and the character position/orientation for each step.
- **Timing:** default step delay is `600ms`; it is configurable through execution options.

---

## 5. Checkpoint Discipline

- Checkpoint 1 covered: folder structure, `AGENTS.md`, and `src/types/coding.ts`.
- Checkpoint 2 added the engagement layer: three-star mastery, chapter map, badges, Kiko
  cosmetics, and win-screen polish.
- Each later checkpoint must be explicitly approved before work continues.
- Verification for every checkpoint: type-check must pass, and no stubs or placeholders may
  remain in delivered files.
