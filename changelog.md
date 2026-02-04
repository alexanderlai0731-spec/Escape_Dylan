# Changelog (Teaching Edition)

This is a beginner-friendly summary of what changed and **why**. It’s written to teach someone who is brand new to coding.

## 1) The game now starts instantly
**What changed**
- The menu no longer blocks you until you enter an API key. You can click **ENTER CAMPUS** immediately.

**Where**
- Main screen logic in [`App.tsx`](App.tsx:1).

**Why it matters**
- For a demo or class showcase, you don’t want a setup step to stop the game from starting.

---

## 2) AI is optional (flavor only)
**What changed**
- The AI key field is still available, but it’s optional. If no key is provided, the game simply skips AI narration.

**Where**
- Optional AI logic in [`App.tsx`](App.tsx:1).
- A tiny helper in [`services/geminiService.ts`](services/geminiService.ts:1) to check whether AI is ready.

**Why it matters**
- This avoids errors and makes the game playable **even without** an API key.

---

## 3) Key storage is local (BYOK only)
**What changed**
- If you **do** enter a Gemini API key, it is saved in your browser’s `localStorage`, which only exists on your device.
- The key is **not** stored in the code or the repository.

**Where**
- Local storage usage in [`App.tsx`](App.tsx:1).

**Why it matters**
- This is safe for a student project and avoids accidentally leaking keys.

---

## 4) README now matches real usage
**What changed**
- The README now says **“no setup required”** to play.
- It explains that AI is optional.
- It explains how to publish on GitHub Pages using `main /docs`.

**Where**
- Documentation in [`README.md`](README.md:1).

**Why it matters**
- New users can understand the project without extra instructions.

---

## 5) Build output created for GitHub Pages
**What changed**
- `npm run build` was run, and the output is in the `/docs` folder.

**Where**
- Build settings in [`vite.config.ts`](vite.config.ts:1).

**Why it matters**
- GitHub Pages can serve the game directly from `main /docs` without extra steps.

---

## 6) Small cleanup to keep the build green
**What changed**
- Removed unused icon imports and unused parameters.

**Where**
- UI file cleanup in [`App.tsx`](App.tsx:1).
- Background component cleanup in [`components/EnvironmentBackground.tsx`](components/EnvironmentBackground.tsx:1).
- Mini-map component cleanup in [`components/MiniMap.tsx`](components/MiniMap.tsx:1).

**Why it matters**
- TypeScript fails the build when unused variables exist. Cleaning them avoids build errors.

---

## 7) Encounter stability and HUD correctness
**What changed**
- Player hidden state is now updated purely from the current tile, so it clears correctly when leaving hide/safe zones.
- Encounter resolution (caught/near-miss/win) is guarded to fire once per overlap instead of spamming messages and timeouts.
- Async narrative results are discarded if the world state changed since the request was made.

**Where**
- Encounter and HUD logic in [`App.tsx`](App.tsx:236).

**Why it matters**
- Players were seeing “stuck hidden” HUD states, repeated capture messages, and narration that contradicted the current position. These fixes make the game feel fair and coherent.

---

## 8) Movement input and proximity thrash fixes
**What changed**
- Keyboard input is rate-limited so holding a key produces controlled movement instead of OS-repeat sprinting.
- Proximity-based effects trigger on band transitions (far/near/caught) instead of every tick.
- Mini-map glitching is tied to proximity bands instead of per-tick distance noise.

**Where**
- Input and proximity handling in [`App.tsx`](App.tsx:302).
- Mini-map effect gating in [`components/MiniMap.tsx`](components/MiniMap.tsx:1).

**Why it matters**
- Prevents runaway movement and visual jitter, keeping tension high without chaotic flicker or thrash.

---

## 9) Synchronized player/enemy updates
**What changed**
- Player moves and enemy moves now resolve in a single ordered update step to avoid back-to-back conflicting world states.
- The enemy tick skips once when a player move just occurred.

**Where**
- World update coordination in [`App.tsx`](App.tsx:115).

**Why it matters**
- This removes oscillating proximity updates and makes encounters feel deterministic rather than “double-stepping.”

---

## 10) Enemy behavior redesign (patrol/alert/hunt)
**What changed**
- Dylan now uses a three-state model with timed transitions: patrol, alert, and hunt.
- Noise events bias Dylan’s search rather than perfect omniscience.

**Where**
- Enemy state and movement resolver in [`App.tsx`](App.tsx:115).

**Why it matters**
- The enemy is still threatening, but not inevitable. Players can break pursuit, hide, and reposition.

---

## 11) Safe rooms reset pursuit and create breathing room
**What changed**
- Entering a safe room clears Dylan’s target and starts a short cooldown where he avoids adjacent tiles.

**Where**
- Safe-zone logic in [`App.tsx`](App.tsx:115).

**Why it matters**
- Safe rooms are no longer traps. They are tactical reset points that restore player agency.

---

## 12) Map layout expanded for loops and landmarks
**What changed**
- Added loop connectors, deeper branches, and more landmark rooms to encourage exploration.

**Where**
- Layout generation in [`utils/mapGenerator.ts`](utils/mapGenerator.ts:1).

**Why it matters**
- The map now offers escape routes and meaningful detours, reducing the “straight hallway chase” problem.

---

## 13) Progression cues and controls clarity
**What changed**
- Added control hints in the HUD and contextual tile messages for safe rooms, hiding, and locked exits.

**Where**
- HUD/header updates and movement hints in [`App.tsx`](App.tsx:487).

**Why it matters**
- Players understand what to do and why a location matters without needing a full tutorial.

---

## 14) Optional fog-of-war for stealth tension
**What changed**
- Added a toggleable fog-of-war that limits visibility radius on the mini-map.

**Where**
- Map rendering in [`components/MiniMap.tsx`](components/MiniMap.tsx:1).
- HUD toggle in [`App.tsx`](App.tsx:487).

**Why it matters**
- Fog-of-war increases tension and rewards careful movement, while remaining optional for clarity.

---

## Summary for the student
- You can **share the link** and the game starts immediately.
- AI is **extra flavor** and never required.
- Deployment to GitHub Pages is **manual but straightforward**.
- Movement and encounters are now **stable and fair**, not glitchy.
- The enemy feels **threatening but not inevitable**.
- The map invites **exploration** with loops and landmarks.
- Controls and progression are **clearer** without heavy tutorials.

If you want to learn more later, you can explore how the game talks to the AI in [`services/geminiService.ts`](services/geminiService.ts:1).
