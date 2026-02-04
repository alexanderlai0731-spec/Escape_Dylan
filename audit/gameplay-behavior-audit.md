# Gameplay Behavior Audit

## Scope
This audit reviews how gameplay state advances over time, including player input, enemy movement, collision/encounter logic, timing mechanisms, and UI side effects. Findings are based on the current implementation in [`App.tsx`](App.tsx:1), map construction in [`utils/mapGenerator.ts`](utils/mapGenerator.ts:1), the map renderer in [`components/MiniMap.tsx`](components/MiniMap.tsx:1), background effects in [`components/EnvironmentBackground.tsx`](components/EnvironmentBackground.tsx:1), and narrative log behavior in [`components/NarrativeLog.tsx`](components/NarrativeLog.tsx:1).

## Gameplay Loop Structure
### High-level loop
- **Game state is driven by React state updates**, not a single centralized loop. The core loop is composed of:
  - A **fixed-interval enemy AI tick** driven by `setInterval` in [`App.tsx`](App.tsx:186) that mutates Dylan’s position every 400ms.
  - **Player movement events** driven by keyboard and map clicks in [`App.tsx`](App.tsx:392) and [`components/MiniMap.tsx`](components/MiniMap.tsx:118).
  - A **world event monitor** (`useEffect` on world changes) that reacts to both player and enemy movement for proximity, collision, and messaging in [`App.tsx`](App.tsx:239).
  - **AI narrative calls** which run asynchronously and append text to the log in [`App.tsx`](App.tsx:331) and [`App.tsx`](App.tsx:355).

### Data flow overview
- **World state** (`GameWorld`) is the shared source of truth for positions: player and Dylan locations are stored in [`App.tsx`](App.tsx:52) and updated by `setWorld` in both player and enemy actions.
- **Derived state** (proximity, hidden status, message log) is computed in the world monitor effect (runs on *every* world update).
- **UI is reactive**: the map, HUD, and narrative log subscribe to state updates and re-render on each update, with transitions and animations in the UI (e.g., `transition-transform` in [`components/MiniMap.tsx`](components/MiniMap.tsx:61)).

### Timing mechanisms
- **Fixed enemy tick:** `setInterval` at 400ms in [`App.tsx`](App.tsx:189).
- **Collision resolution delay:** `setTimeout(() => setView('END'), 1500)` for win/lose transitions in [`App.tsx`](App.tsx:268), [`App.tsx`](App.tsx:282), and [`App.tsx`](App.tsx:312).
- **Background animation:** `requestAnimationFrame` loop for rain/lightning in [`components/EnvironmentBackground.tsx`](components/EnvironmentBackground.tsx:74).
- **UI transitions:** CSS transitions and animation classes in [`components/MiniMap.tsx`](components/MiniMap.tsx:61) and [`components/MiniMap.tsx`](components/MiniMap.tsx:185).

## Player Actions and Movement
### Inputs
- **Keyboard movement**: arrow/WASD keys in [`App.tsx`](App.tsx:392) move 1 tile per keydown if a node exists at the target coordinate.
- **Click movement**: map tiles in [`components/MiniMap.tsx`](components/MiniMap.tsx:118) allow clicking adjacent tiles only.

### Movement rules
- Movement is **tile-to-tile** on a grid; adjacency is limited to cardinal directions only (`dx/dy` in [`components/MiniMap.tsx`](components/MiniMap.tsx:37)).
- The player can move into **any node type** without restriction; only Dylan has a safe-zone restriction.
- Each player move increments `turnCount` in [`App.tsx`](App.tsx:307).

### Interaction side effects
- Key pickup and win condition are checked immediately after movement in [`App.tsx`](App.tsx:309).
- AI narrative triggers on entering certain node types (`room`, `office`, `hide`, `library`, `safe`) in [`App.tsx`](App.tsx:321) and runs asynchronously.

## Enemy (Dylan) Behavior
### Movement logic
- Dylan moves every 400ms (unless 5% stand-still) in the interval in [`App.tsx`](App.tsx:186).
- **Primary behavior:** BFS pathfinding toward player (`getNextStepTowards`) in [`App.tsx`](App.tsx:16).
- **Safe zone restriction:** Dylan cannot enter nodes of type `safe`, so the pathfinding step is nullified if next step is safe (`SAFE ZONE LOGIC` in [`App.tsx`](App.tsx:203)).
- **Fallback behavior:** random wander to adjacent non-safe tiles when blocked or no path found in [`App.tsx`](App.tsx:216).

### Timing and update model
- Dylan updates are **time-based** (interval), while player updates are **event-based** (input). This mix is a primary source of potential timing desynchronization.

## Collision, Proximity, and Encounters
### World event monitor
- A `useEffect` subscribed to `world` and `view` runs on **every** world update in [`App.tsx`](App.tsx:239).
- On each update, it:
  1. Recomputes player hidden/safe state and sets `playerStats.isHidden` (with a conditional that can skip updates).
  2. Computes proximity (`100 - dist*10`) and updates `gameState.dylan_proximity`.
  3. Triggers encounter outcomes when `dist === 0` or `dist === 1`.

### Encounter logic
- If **distance = 0**:
  - In safe zone: flavor message (should not happen, but can via race).
  - In hide: 30% per tick to lose, otherwise repeated breathing message throttled.
  - In open: immediate lose.
- If **distance = 1**:
  - Randomized near-miss flavor messages (~30% chance) with simple text dedupe.

### Critical detail
- The collision logic runs **every 400ms** (whenever Dylan moves) *and* on each player movement. This means encounter checks can fire repeatedly in rapid succession if the player and Dylan share a tile over multiple ticks, leading to message spam and repeated transitions.

## Timing/Interval Interactions & Race Conditions (Deep Dive)
### Mixed timing sources
- **Enemy movement**: fixed interval (`setInterval`).
- **Player movement**: immediate input events.
- **Collision effects**: derived in a separate effect, dependent on `world` changes.
- **AI calls**: asynchronous network requests that append messages after a delay.

This creates **three asynchronous streams** affecting state: interval updates, input updates, and network callbacks. They are not synchronized, so transient states can be observed by the monitor effect in unpredictable order.

### Potential race conditions
1. **World updates in rapid succession**
   - Dylan moves every 400ms regardless of player actions. If the player moves during the same time window, the `world` state can flip twice before the monitor effect settles, causing proximity to oscillate.
2. **Collision detection repeated across ticks**
   - When Dylan and player overlap, the effect can re-run before `view` changes, repeatedly enqueueing messages and multiple `setTimeout` calls. This can produce multiple end-state transitions or duplicated log entries (even if the view change hides the game later).
3. **Async narrative append interleaving**
   - `triggerAiContext` uses `world!` and `playerStats` from closure, not a snapshot at call time. The response arrives later and appends narrative that may no longer match current positions, creating apparent “desync” between narrative and actual gameplay.
4. **Hidden status update conditional**
   - The hidden state is set with the condition `prev.isHidden === isHidden || isSafe ? prev : ...` in [`App.tsx`](App.tsx:251). The `|| isSafe` branch means **any safe zone short-circuits updates** and can prevent changes in hidden state even when moving out of a hide/safe tile. This can lead to UI state desync (HUD showing hidden when not hidden).
5. **Interval uses `view` only**
   - The Dylan interval does not stop on end conditions until `view` flips. A player caught can still be moved by input or Dylan can still move for up to 1.5s before the end view is shown, leading to “post-death” movement and additional log spam.

## Likely Sources of Instability or Glitchy Feel
### Timing and update frequency
- **Dylan tick rate is extremely fast** (400ms), which can feel like teleporting or jitter, especially when the player moves more slowly. This is a tuning issue, but it amplifies any race conditions.
- **UI transitions (300–500ms)** overlap with the 400ms movement tick, producing visible jitter if a new position update occurs before the previous transition completes ([`components/MiniMap.tsx`](components/MiniMap.tsx:61) and [`components/MiniMap.tsx`](components/MiniMap.tsx:185)).

### State flow issues
- **Hidden status update can be stale** due to the conditional logic noted above. This is a likely bug in state flow logic (not just tuning).
- **Proximity and narrative updates** are based on current `world` but are updated after the state change, so if multiple world updates happen quickly, the HUD can feel inconsistent or “laggy.”

### Collision logic & desync
- **Multiple collision resolution paths** can be triggered because the monitor effect is not debounced. This makes the game feel chaotic (e.g., multiple “caught” messages while still walking).
- **Safe-zone collision message** can occur even though Dylan shouldn’t enter safe nodes, indicating either a pathfinding bypass or state order issue (race). This is likely a bug or race rather than tuning.

### Randomization spikes
- **Random 5% idle**, **random fallback moves**, **random catch chance in hide**, **random near-miss messages**, plus **random lightning** in background effects combine into a large amount of nondeterminism. This is largely a design/tuning issue, but the aggregate can make the game feel unstable when paired with the fast tick.

### Input handling
- **Keyboard input is not rate-limited**. Holding a key may generate repeated keydown events at OS repeat rates, which can cause rapid movement and multiple state updates in a short time window. This is likely a tuning/design issue unless it causes logic failure.

## Issue Categories (Bug vs Tuning)
### State Flow / Logic (Likely Bugs)
- **Hidden status update conditional** can prevent clearing `isHidden` after leaving a safe or hide tile. The conditional in [`App.tsx`](App.tsx:251) appears incorrect and can lock HUD state.
- **Multiple end-state triggers** can queue multiple messages and `setTimeout` calls before `view` changes, causing unpredictable logs and potential multiple transitions.
- **Narrative async mismatch**: AI responses can narrate stale positions or distances because `triggerAiContext` uses closure data and doesn’t validate current positions when results arrive.

### Timing / Concurrency (Mixed)
- **Enemy tick interval (400ms)** combined with UI transitions (300–500ms) can cause animation overlap and visible jitter (tuning + UI issue).
- **Mixed timing sources** (interval, input, async network, animation frame) can result in non-deterministic ordering of state updates (structural risk).

### Collision / Encounter (Bug or Design)
- **Safe-zone collision message** implies cases where Dylan reaches the player in safe zones (race or pathing edge case). This is likely a bug.
- **Hide tile catch chance per tick**: Because the check runs every 400ms, the player’s survival is probabilistic over multiple ticks. This may feel unfair or chaotic; likely a tuning/design issue.

### Input Handling (Design/Tuning)
- **Unthrottled movement** from keyboard repeat can create “teleporting” when holding keys, producing fast chain updates that clash with enemy ticks (tuning).

### UI / Visual (Design/Tuning)
- **Glitch effects** in map render use random offsets per render (`Math.random()` in [`components/MiniMap.tsx`](components/MiniMap.tsx:115)), so re-renders can cause visual flicker that feels like jitter but is purely visual.
- **Environment background animation** via `requestAnimationFrame` and lightning `setTimeout` introduces continuous visual activity that can read as instability, even if gameplay logic is stable.

## Summary
The gameplay loop is **state-driven with concurrent timing sources**. The key contributors to glitchy or inconsistent feel are:
- **High-frequency enemy interval** intersecting with player input and UI transitions.
- **Collision logic running on every world change** without debouncing.
- **Async narrative responses** that can arrive out of sync with the current world.
- **Potential hidden-state update bug** that can desync HUD status.

The most likely **bugs** are in state-flow and collision gating, while many perceived issues are **tuning/design** (tick rate, randomization, UI animations). To stabilize gameplay, later phases should consider synchronizing updates or converting movement to a consistent tick-based model, but that is outside this investigation scope.
