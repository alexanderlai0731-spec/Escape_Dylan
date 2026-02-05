# Gameplay Clarity and Solvability Plan (Minimal Changes)

## Intent and Constraints
- Preserve the existing loop: **explore → find Iron Gate Key → reach exit**.
- Keep the current systems and avoid refactors; only minimal logic and tuning changes.
- Improve readability and fairness through **placement rules, light guidance, and map edits**.

## 1) Key Discovery (Random but Reasonable)
### Plan
- **Curated random placement**: keep randomness, but choose from a small set of **named landmark rooms** (e.g., Principal Office, Rare Books, Headmaster Hall). This keeps surprise without arbitrariness.
- **Guaranteed hint trail**: add lightweight proximity cues using existing messaging (no new UI system):
  - When the player is within **3–4 steps** of the key, show a short line like “You notice a faint metallic clink nearby.”
  - When within **1–2 steps**, show a stronger line like “The key must be close.”
- **Automatic pickup remains** when stepping onto the key tile.

### Classification
- **Logic/design**: placement selection list, proximity hint logic.
- **Tuning**: distance thresholds and hint frequency.

### Why it helps
Players can **reason about progress** without removing exploration uncertainty, and randomness stays but feels fair.

## 2) Map Structure (Readable, Looping, Fewer Dead Ends)
### Plan
- **Reduce dead ends** by converting a small number of single-tile spurs into connectors between nearby corridors.
- **Add 2–3 loops** in the largest map clusters so that every major area has **at least two ways out**.
- **Space meaningful rooms** (key candidates, safe rooms, exit approach) by ensuring they are **not adjacent** and are separated by short corridors.
- **Keep the map conceptually simple**: avoid new room types; just rewire corridors.

### Classification
- **Logic/design**: map graph edits in `generateSchoolMap()`.
- **Tuning**: which corridors become connectors.

### Why it helps
Loops create escape routes and reduce frustration; clearer structure makes navigation feel intentional.

## 3) Player Guidance (Lightweight, In-World Cues)
### Plan
- **HUD objective line**: show a short current objective (e.g., “Objective: Find the Iron Gate Key” or “Objective: Reach the exit”).
- **Contextual room hints**: when entering key-candidate landmarks, add a short themed clue (e.g., “Old records are kept here. Useful things are often stored nearby.”).
- **Exit lock message persists**: keep the existing “Gate is locked” line but also add a **one-time reminder** pointing back to the key.

### Classification
- **Logic/design**: add small message triggers.
- **Tuning**: message frequency and phrasing.

### Why it helps
Players always know **what to do next** without explicit tutorials, preserving immersion.

## 4) Safe Room Role (Support Repositioning)
### Plan
- **Reinforce pursuit break**: when the player enters a safe room, Dylan’s target is cleared and he **searches elsewhere** for a short time.
- **Cooldown buffer remains**: Dylan avoids re-entering safe-room-adjacent tiles for a brief window.

### Classification
- **Logic/design**: safe-room resets target/search behavior.
- **Tuning**: cooldown duration.

### Why it helps
Safe rooms become **tactical reset points**, not traps, which supports exploration.

## 5) Solvability Guarantee (Per-Run Validation)
### Plan
- **Reachability validation** on map generation:
  - Ensure the key and exit are reachable from the start using the existing grid graph.
  - Ensure at least **one loop** exists between start and exit region (two distinct paths).
  - Ensure a **minimum distance** between start, key, and exit so the loop is meaningful.
  - If a rule fails, **re-roll key placement** or apply a small corridor connector adjustment.

### Classification
- **Logic/design**: validation checks and reroll/connector adjustment.
- **Tuning**: minimum distance and loop definition.

### Why it helps
Guarantees the escape loop is **always solvable and readable**, removing unwinnable or confusing runs.

## Change Summary by Type
### Pure Tuning
- Distance thresholds for key proximity hints.
- Safe-room cooldown duration.
- Minimum distance checks between start, key, and exit.

### Logic/Design Changes
- Curated random key placement list.
- Proximity hint triggers tied to key distance.
- Corridor connector edits to reduce dead ends and add loops.
- Reachability/loop validation on generation.
- Objective and room hint messaging.

## Minimal Implementation Checklist
1. Update `generateSchoolMap()` to rewire a few corridors into loops and reduce dead ends.
2. Curate key candidate rooms and keep random selection within that set.
3. Add proximity-based hint messages using existing messaging pipeline.
4. Add/adjust HUD objective text and single-use exit reminder.
5. Add reachability validation and reroll logic for key placement.

## Expected Player Experience Improvement
- **Clearer progression**: hints and objective text signal where to go without hand-holding.
- **Fair exploration**: key placement feels purposeful and discoverable.
- **Readable map**: loops and reduced dead ends allow escape and reorientation.
- **Reliable solvability**: every run supports the intended escape loop.
