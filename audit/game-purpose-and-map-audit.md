# Game Purpose and Map Audit

## What the game actually does today
- **Single-map survival/escape loop**: the game generates one large school map and runs a single session until the player is caught or reaches the exit with the key.
- **Win condition**: stepping on the exit tile **with** the Iron Gate Key triggers a win transition (no multi-level progression).
- **Loss condition**: Dylan shares the player’s tile (or the player fails a hide check while overlapping) and triggers a loss transition.
- **No multi-level structure**: there is one map per run; a new run regenerates the map but does not create additional levels.

Sources: [`App.tsx`](App.tsx:446), [`utils/mapGenerator.ts`](utils/mapGenerator.ts:3).

## Intended goal and escape loop
**Intended loop** inferred from logic:
1. Explore the map to locate the **Iron Gate Key**.
2. Travel to the **exit tile** (`Old Basement Entrance`).
3. Win if the key is in inventory.

The loop is explicit in the movement handler:
- Key pickup check when the player steps on the key node.
- Win check when the player steps on the exit node **and** has the key.

Sources: [`App.tsx`](App.tsx:460), [`utils/mapGenerator.ts`](utils/mapGenerator.ts:175).

## Key existence, placement, and collection
### Does a key exist?
Yes. The game places a key via `exitKeyLocationId` and checks pickup on player movement.

### How is it placed?
- The key location is **randomly selected** from nodes whose names include **Principal** or **Rare Books**. (A fallback uses the last node if no matches.)
- This means the key **always exists**, but its location is limited to a subset of rooms.

### How is it collected?
- When the player moves onto the `exitKeyLocationId`, the key is added to inventory and a message is shown.

Sources: [`utils/mapGenerator.ts`](utils/mapGenerator.ts:209), [`App.tsx`](App.tsx:468).

## Win/escape conditions and transitions
- **Win**: stepping on an `exit` tile while inventory includes `Iron Gate Key`.
- **Lose**: proximity/overlap with Dylan triggers loss after a brief delay.
- **No level transitions**: end screen is a terminal state; restarting generates a new map but no new level.

Sources: [`App.tsx`](App.tsx:460), [`App.tsx`](App.tsx:395).

## Map generation: static or dynamic?
- **Generated at runtime** using `generateSchoolMap()` on each new game.
- The **layout is deterministic** (same nodes and coordinates), but there is **randomness in key placement and Dylan spawn choice**.
- From a player perspective, the layout is effectively static across runs, with only small item/AI variation.

Sources: [`App.tsx`](App.tsx:173), [`utils/mapGenerator.ts`](utils/mapGenerator.ts:3).

## Solvability and reachability
### Is the map solvable?
- **Yes in principle**, because the exit tile exists and the key is placed on reachable nodes, all connected by grid adjacency.
- There is no explicit solvability check or path validation, but the layout is a single connected graph by construction.

### Are any tiles unreachable?
- Tiles are added on a consistent grid with adjacency only by cardinal direction.
- There are **no isolated subgraphs** in the layout data as written; nodes are stitched by corridors and connectors.
- No dynamic locks or one-way gates exist in code.

Sources: [`utils/mapGenerator.ts`](utils/mapGenerator.ts:16), [`App.tsx`](App.tsx:300).

## Room labels and gameplay mechanics
- **Mostly cosmetic**: room names (e.g., “Cafeteria”, “Library”, “Dorms”) are used for narrative and UI display but do not add mechanical effects.
- **Functional tiles** are limited to types:
  - `exit`: allows winning with key.
  - `hide`: sets hidden state and changes encounter logic.
  - `safe`: prevents Dylan entering and breaks pursuit.
  - `start`: purely positional.
- Other labels do not modify movement or interactions.

Sources: [`types.ts`](types.ts:22), [`App.tsx`](App.tsx:367), [`App.tsx`](App.tsx:460).

## Exploration quality and dead space
- The current layout is large but **mostly corridor-connected**, with many rooms that are **cosmetic**.
- Recent changes add **loops and landmarks**, but exploration still relies on tile labels and narrative rather than mechanics.
- There are **no optional rewards** besides the single key, so most branches are informational rather than impactful.

Sources: [`utils/mapGenerator.ts`](utils/mapGenerator.ts:16).

## Fog-of-war and player omniscience
- **Fog-of-war is optional** and can be toggled in the HUD.
- When disabled, the player has near-omniscient map visibility (full minimap). When enabled, visibility is radius-based.

Sources: [`App.tsx`](App.tsx:686), [`components/MiniMap.tsx`](components/MiniMap.tsx:110).

## Can the player realistically evade the enemy?
- The enemy now has **patrol/alert/hunt** states and **time-limited pursuit**, which makes evasion feasible.
- Safe rooms reset pursuit and impose a short cooldown where Dylan avoids adjacent tiles.
- However, the enemy tick is still frequent, so survival is **possible but demanding**.

Sources: [`App.tsx`](App.tsx:115), [`App.tsx`](App.tsx:370).

## Disconnects between intention, UI messaging, and reality
### Disconnects observed in code
- The UI and narrative imply broader interactions, but **only a small subset of tile types affect mechanics**.
- The key is real, but **only spawns in a narrow set of rooms**, which can make exploration feel unrewarding.
- The map looks large, but **mechanical variety is limited**, so exploration can feel purposeless beyond the key search.

### Summary of reality vs intention
- **Intended**: explore, find key, escape.
- **Actual**: explore largely cosmetic spaces, find key in a limited subset, then exit; no multi-level or additional goals.

## Bottom line
The game **does have a real key and a real exit**, and a win condition exists. The map is **generated but mostly static**, with random key placement among a small set of rooms. Most room labels are **cosmetic**. There are no multi-level transitions. Exploration is possible but not always meaningful because mechanics are concentrated in a few tile types, creating a mismatch between the map’s visual complexity and its mechanical depth.
