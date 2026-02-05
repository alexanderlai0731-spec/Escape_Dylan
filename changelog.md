# Changelog (Teaching Edition)

This is a beginner-friendly summary of what changed and **why**. It’s written to teach someone who is brand new to coding.

## 1) The game now starts instantly
**What changed**
- The menu no longer blocks you until you enter an API key. You can click **ENTER CAMPUS** immediately.

**Where**
- Main screen logic in [`App.tsx`](App.tsx:1).

**Why it matters**
- For a demo or class showcase, you don’t want a setup step to stop the game from starting.

**Teaching note (beginner-friendly)**
- This is a lesson about **removing hard dependencies** from the “happy path.” If a feature is optional, the app should still work without it.
- In React, the **start button** should only depend on core game state, not on optional features like AI.
- This improves **time-to-first-play**, which is a key UX metric: how fast can a player do something fun?

---

## 2) AI is optional (flavor only)
**What changed**
- The AI key field is still available, but it’s optional. If no key is provided, the game simply skips AI narration.

**Where**
- Optional AI logic in [`App.tsx`](App.tsx:1).
- A tiny helper in [`services/geminiService.ts`](services/geminiService.ts:1) to check whether AI is ready.

**Why it matters**
- This avoids errors and makes the game playable **even without** an API key.

**Teaching note**
- This is an example of **feature gating**: you only call an API when a feature is enabled.
- The code checks for a key before calling the AI service to avoid runtime errors and expensive network calls.
- This pattern helps keep the app **stable and testable** when external services are unavailable.

---

## 3) Key storage is local (BYOK only)
**What changed**
- If you **do** enter a Gemini API key, it is saved in your browser’s `localStorage`, which only exists on your device.
- The key is **not** stored in the code or the repository.

**Where**
- Local storage usage in [`App.tsx`](App.tsx:1).

**Why it matters**
- This is safe for a student project and avoids accidentally leaking keys.

**Teaching note**
- `localStorage` is a **browser-only storage** area. It does not go into GitHub or your source files.
- This teaches **separation of secrets and code**: never commit private keys into a repo.
- In production, you’d use environment variables or a backend, but for class projects, local storage is a safe compromise.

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

**Teaching note**
- Documentation is a **contract** between you and your users.
- If the README is wrong, people assume the project is broken.
- This teaches the idea of **truthful onboarding**: match your docs to how the app actually behaves.

---

## 5) Build output created for GitHub Pages
**What changed**
- `npm run build` was run, and the output is in the `/docs` folder.

**Where**
- Build settings in [`vite.config.ts`](vite.config.ts:1).

**Why it matters**
- GitHub Pages can serve the game directly from `main /docs` without extra steps.

**Teaching note**
- Front-end apps are **compiled** into static files (HTML/CSS/JS) for deployment.
- GitHub Pages serves static files only; that’s why we build into `/docs`.
- This is a concrete example of **build vs. source**: you edit source, but deploy the build output.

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

**Teaching note**
- TypeScript is strict on unused variables because they often signal mistakes.
- Cleaning up warnings teaches **code hygiene** and keeps CI (automated builds) passing.
- This is why small “non-feature” changes are still important in real projects.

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

**Teaching note**
- This is a lesson in **state truth**: the HUD should always reflect the current map tile, not stale state.
- The “guard once per overlap” pattern prevents repeated side effects when a condition stays true over multiple ticks.
- Async calls can return late, so we **validate the world snapshot** before showing messages.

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

**Teaching note**
- Rate-limiting input is a **game loop safety** technique: you control the pace of actions.
- Band-based triggers teach **event-driven design**: only react when state meaningfully changes.
- This also reduces UI noise, which helps readability and focus for the player.

---

## 9) Synchronized player/enemy updates
**What changed**
- Player moves and enemy moves now resolve in a single ordered update step to avoid back-to-back conflicting world states.
- The enemy tick skips once when a player move just occurred.

**Where**
- World update coordination in [`App.tsx`](App.tsx:115).

**Why it matters**
- This removes oscillating proximity updates and makes encounters feel deterministic rather than “double-stepping.”

**Teaching note**
- This is about **race conditions**: two updates should not fight each other in the same moment.
- When you combine updates into one step, you get predictable results.
- Games feel fair when the order of operations is consistent and transparent.

---

## 10) Enemy behavior redesign (patrol/alert/hunt)
**What changed**
- Dylan now uses a three-state model with timed transitions: patrol, alert, and hunt.
- Noise events bias Dylan’s search rather than perfect omniscience.

**Where**
- Enemy state and movement resolver in [`App.tsx`](App.tsx:115).

**Why it matters**
- The enemy is still threatening, but not inevitable. Players can break pursuit, hide, and reposition.

**Teaching note**
- This demonstrates a simple **state machine**, a core AI pattern.
- Each state has rules and timers, making behavior feel smart but still readable.
- Noise bias is an example of **partial information** AI: it reacts to signals, not magic knowledge.

---

## 11) Safe rooms reset pursuit and create breathing room
**What changed**
- Entering a safe room clears Dylan’s target and starts a short cooldown where he avoids adjacent tiles.

**Where**
- Safe-zone logic in [`App.tsx`](App.tsx:115).

**Why it matters**
- Safe rooms are no longer traps. They are tactical reset points that restore player agency.

**Teaching note**
- Safe rooms are **designed affordances**: they teach players a strategy.
- The cooldown is a small timing rule that turns safety into **tactical planning** rather than a dead-end.
- This improves fairness without making the enemy harmless.

---

## 12) Map layout expanded for loops and landmarks
**What changed**
- Added loop connectors, deeper branches, and more landmark rooms to encourage exploration.

**Where**
- Layout generation in [`utils/mapGenerator.ts`](utils/mapGenerator.ts:1).

**Why it matters**
- The map now offers escape routes and meaningful detours, reducing the “straight hallway chase” problem.

**Teaching note**
- Loops are a classic level design tool: they give players **choice and recovery paths**.
- Landmarks help players build a **mental map**, which reduces frustration in large layouts.
- This teaches that map design is **not just art**—it’s a gameplay system.

---

## 13) Progression cues and controls clarity
**What changed**
- Added control hints in the HUD and contextual tile messages for safe rooms, hiding, and locked exits.

**Where**
- HUD/header updates and movement hints in [`App.tsx`](App.tsx:487).

**Why it matters**
- Players understand what to do and why a location matters without needing a full tutorial.

**Teaching note**
- “Show, don’t tell” is a UX principle: small cues guide players more effectively than long instructions.
- Tile messages are **contextual feedback** triggered by player actions.
- This is the difference between **explicit tutorial screens** and **in-world guidance**.

---

## 14) Optional fog-of-war for stealth tension
**What changed**
- Added a toggleable fog-of-war that limits visibility radius on the mini-map.

**Where**
- Map rendering in [`components/MiniMap.tsx`](components/MiniMap.tsx:1).
- HUD toggle in [`App.tsx`](App.tsx:487).

**Why it matters**
- Fog-of-war increases tension and rewards careful movement, while remaining optional for clarity.

**Teaching note**
- Fog-of-war is a **risk/reward slider**: it increases tension but can frustrate new players.
- Making it optional lets players choose how challenging the map feels.
- This demonstrates **accessibility by choice**, a beginner-friendly design strategy.

---

## 15) Clear objective display in the HUD
**What changed**
- The HUD now shows the current objective (find the key, then reach the exit).
- The objective updates automatically when the player picks up the key or reaches the locked gate.

**Where**
- Objective state and HUD wiring in [`App.tsx`](App.tsx:96).
- Objective display layout in [`components/GameHUD.tsx`](components/GameHUD.tsx:5).

**Why it matters**
- Players are never confused about the next step, but we keep the guidance lightweight (no tutorial screen).

**Teaching note**
- The HUD is a **single source of truth** for goals; players shouldn’t have to remember everything.
- Updating the objective teaches the concept of **state-driven UI**: the interface changes when data changes.
- This is also a gentle way to communicate game rules without pausing the game.

---

## 16) Key discovery feels fair without removing randomness
**What changed**
- Key placement is still random, but only within a **curated set of landmark rooms** (e.g., Principal's Office, Rare Books).
- Added proximity hints (“metallic clink”) when the player is close to the key.

**Where**
- Curated key candidates and validation in [`utils/mapGenerator.ts`](utils/mapGenerator.ts:209).
- Proximity hint messaging in [`App.tsx`](App.tsx:468).

**Why it matters**
- Randomness stays fun, but the key is discoverable in places that make narrative sense, so exploration feels purposeful.

**Teaching note**
- This is a lesson in **controlled randomness**: you keep variety but avoid unfair placement.
- Curated candidates teach players **pattern recognition** (“important rooms might matter”).
- Proximity hints are a **feedback loop**: player exploration gets rewarded with information.

---

## 17) Map loops added to reduce dead ends
**What changed**
- Added courtyard connectors that create extra loops and alternate routes.

**Where**
- Loop connectors in [`utils/mapGenerator.ts`](utils/mapGenerator.ts:129).

**Why it matters**
- Loops give players escape options and reduce the “walk into a trap” feeling.

**Teaching note**
- Even a small connector can massively change player flow.
- This shows how **graph structure** influences difficulty and pacing.
- A loop is a simple fix with high gameplay impact.

---

## 18) Solvability checks for every run
**What changed**
- Map generation now validates reachability and spacing between start → key → exit.
- If the key location fails the spacing rules, a new candidate is chosen from the curated set.

**Where**
- Reachability/loop/spacing checks in [`utils/mapGenerator.ts`](utils/mapGenerator.ts:209).

**Why it matters**
- Every run supports the intended escape loop, which is critical for fairness and learning.

**Teaching note**
- Procedural generation still needs **rules and tests** so it doesn’t create broken maps.
- The game now checks for reachability and distances, which are simple but powerful validations.
- This teaches that “random” does not mean “unchecked.”

---

## Summary for the student
- You can **share the link** and the game starts immediately.
- AI is **extra flavor** and never required.
- Deployment to GitHub Pages is **manual but straightforward**.
- Movement and encounters are now **stable and fair**, not glitchy.
- The enemy feels **threatening but not inevitable**.
- The map invites **exploration** with loops and landmarks.
- Controls and progression are **clearer** without heavy tutorials.
- Objectives and key discovery now feel **guided but not scripted**.
- The map is **more readable** with added loops and solvability checks.

If you want to learn more later, you can explore how the game talks to the AI in [`services/geminiService.ts`](services/geminiService.ts:1).
