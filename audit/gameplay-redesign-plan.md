# Gameplay Redesign Plan (Tension, Fairness, Clarity)

## Goals & Design Principles
- Preserve the horror/maze RPG tone while restoring **player agency** and **clarity**.
- Keep Dylan threatening but **not inevitable** by introducing uncertainty in pursuit.
- Make exploration **rewarding** instead of punishing.
- Use lightweight feedback and affordances rather than heavy tutorials.

## Proposed Changes Overview
This plan groups changes into four categories:
- **Tuning**: adjust speeds, timers, probabilities.
- **Logic Changes**: enemy awareness, detection, pursuit behavior.
- **Map Generation/Layout**: branching, loops, landmarking, pacing.
- **UX/Feedback**: cues, hints, and readability improvements.

## 1) Enemy Movement & Detection Model
### Current Issue
- Dylan feels omniscient and relentless, creating **inevitable capture** rather than tense pursuit.

### Proposed Model (High-Level)
Introduce a **three-state enemy behavior model** that defines how Dylan chooses movement:
- **Patrol Mode** (default): Dylan follows a route or wander logic with mild bias toward high-traffic areas.
- **Alert Mode** (investigate): Dylan is drawn toward **noise events** or **recent sightings** but may lose the target.
- **Hunt Mode** (confirmed): Dylan has a direct pursuit for a **limited duration** before reverting to Alert or Patrol.

### Design Intent
- Patrol creates **breathing room** and a baseline of unpredictability.
- Alert introduces **tension spikes** without guaranteeing capture.
- Hunt feels dangerous but **time-bounded**, so players can survive by hiding or breaking line of pursuit.

### Classification
- **Logic changes**: enemy awareness states and transition conditions.
- **Tuning**: hunt duration, alert radius, movement speed per state.

## 2) Safe Room & Stealth Mechanics
### Current Issue
- Safe rooms only prevent capture while Dylan camps nearby, effectively trapping players.

### Proposed Mechanics
- **Safe rooms break pursuit**: entering a safe room immediately **clears Dylan’s current target**.
- **Stealth cooldown**: Dylan should **avoid re-entering safe-room-adjacent tiles** for a short time window.
- **Visibility suppression**: while in a safe room, player is **invisible**, reducing detection probability and removing direct pathing.

### Design Intent
- Safe rooms become **tactical reset points**, not dead ends.
- Players can **reposition** and **choose timing** to re-enter the map.

### Classification
- **Logic changes**: pursuit reset and detection suppression.
- **Tuning**: cooldown duration and re-detection probability.

## 3) Revised Map Structure Principles
### Current Issue
- The layout is corridor-heavy with short dead ends and minimal branching, so exploration is unrewarding and risky.

### Proposed Map Guidelines
- **Add loops**: ensure multiple ways to return to a main path.
- **Branch depth**: include longer optional branches with at least one meaningful reward.
- **Landmarks**: add recognizable rooms and visual cues to orient the player.
- **Chokepoints**: reduce immediate choke zones near the start so early movement doesn’t funnel into capture.

### Design Intent
- Loops allow **escape routes**, enabling player agency under pressure.
- Longer branches create **meaningful risk/reward**.
- Landmarks improve **spatial memory** and clarity.

### Classification
- **Map generation/layout changes**: branching, loops, landmarks, and path redundancy.

## 4) Progression & Controls Clarity
### Current Issue
- Players are unsure how to progress, what tiles do, or what actions are available.

### Proposed Improvements
- **Tile affordances**: provide short contextual text for special tiles (e.g., “Safe Room — Dylan can’t see you here”).
- **Action hints**: show a brief, stylized control legend in the HUD (WASD / arrows + “Click to move”).
- **Progress cues**: highlight key progression nodes (e.g., “Key Area nearby” or “Exit locked”).
- **Goal reminders**: lightweight updates after major events (e.g., “You found the key — the exit is south”).

### Design Intent
- Reduce ambiguity without breaking immersion.
- Encourage exploration by clarifying **why** a location matters.

### Classification
- **UX/feedback improvements**: textual cues, light legend, short narrative hints.
- **Tuning**: frequency of hints and their visibility strength.

## 5) New Concepts (Minimal Additions)
### Enemy “Lost Target” State
- When Dylan loses sight or the player enters a safe room, he **reverts to Alert** with a slow search pattern.

### “Noise Events”
- Certain actions (sprinting, interacting, or moving in specific tiles) create noise that **temporarily biases** Dylan’s pathing.

### Optional Fog-of-War
- Limit map visibility radius to emphasize stealth and exploration (toggleable).

### Classification
- **Logic changes**: lost target, alert bias.
- **Tuning**: noise radius and duration.
- **UX**: optional fog-of-war clarity.

## 6) Tuning Recommendations (Non-Design Changes)
- **Enemy speed**: Dylan should be slightly slower than the player in Patrol/Alert, and only match or exceed in Hunt.
- **Hunt duration**: short windows (e.g., 5–10 seconds) to preserve tension without inevitability.
- **Safe-room cooldown**: brief lockout on Dylan’s proximity to the safe room (e.g., 3–6 seconds).

## Expected Outcomes
- **Tense but fair**: Dylan is dangerous but not all-knowing.
- **Exploration rewarded**: branches and loops create meaningful choices.
- **Clarity improved**: players understand the “why” behind actions and tiles.
- **Stealth viable**: safe rooms become legitimate tools rather than traps.

## Implementation Notes (Non-Code)
- Keep enemy state logic minimal and readable.
- Use short, themed UI cues to maintain immersion.
- Avoid refactoring architecture; layer changes on top of current loop/state patterns.
