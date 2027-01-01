# STRATA — seed "Disney Professor of Archaeology"
**Fun hypothesis:** a falling-sand excavation. You carve rock and dirt with a pick or brush, and the sand above collapses in realistic cascades. You guide relics down by sculpting collapses, not by grabbing them.
- Pick = fast but cracks relics.
- Brush = slow but safe.

It's tactile, emergent and surprising.
**The moment we want:** you chip away the last rock lip under a sand pocket; the sand pours down in a roaring cascade and carries the golden idol straight into the cart below.

## Simulation
- Cellular grid 240x135 (4px cells, 960x540), rendered with ImageData each frame from a Uint8Array of materials.
- Process bottom-up with alternating left/right scan order.

| Material | Behavior |
|---|---|
| EMPTY | |
| SAND | falls down, or diagonally down, if empty |
| DIRT | static; removed by brush or pick |
| ROCK | static; pick only |
| WATER | falls, then spreads sideways |
| BEDROCK | indestructible |

- **Relics:** rigid 4x4-cell objects simulated as separate bodies.
  - Each falls at 1 cell per tick if the 4 cells below are all empty or water.
  - On sand slopes it slides diagonally if free.
  - Sand flowing onto it piles up. Relics can't pass through anything solid.
  - Each relic has a value and an integrity.

## Tools
- The cursor shows the tool circle.
- **LMB: PICK.** Radius 5 cells, removes ROCK/DIRT/SAND quickly (30 cells per frame within the circle, nearest first). If the pick circle overlaps a relic, the relic takes a crack: value x0.5 per crack, max 2 cracks, and shatters on the 3rd.
- **RMB: BRUSH.** Radius 7, removes DIRT/SAND only, slowly (6 cells per frame), and never harms relics.
- Chipping sound (short noise bursts) pitched by material.

## Goal per dig
- Get relics into the mine cart zone(s) at the bottom (a highlighted pit).
- Each dig has a cave-in timer of 100s, shown as rumbling cracks along the top. Tremors every 20s shake loose sand (random columns) as pressure.
- At 0 the dig collapses: end that dig and keep the relics already collected.
- A dig is "complete" at 2+ relics delivered; all relics = bonus.

## Session
5 digs, each a handcrafted generator with layered strata and a new twist:
1. **Roman Villa:** sand and dirt, easy.
2. **Bronze Age:** rock shelves; use the pick carefully.
3. **Flooded Barrow:** water pockets that wash relics sideways when opened.
4. **Fossil Bed:** a big 8x4 fossil that must come down a winding shaft.
5. **Finale, "The Lost Tomb":** a 12x6 golden sarcophagus down a long chamber with collapsing sand ceilings and water.

- **Ending:** a museum wall showing every relic you delivered (cracked ones with visible cracks) and total value.

## Must feel
- Sand cascades look and sound great (a continuous soft hiss whose volume follows the number of moving sand cells).
- Relics bobbing down on sand flows.
- Cracking a relic with the pick hurts: a crack sound and a red flash.

## Pitfalls
- Performance: keep the sim under 4ms/frame with typed arrays and no per-cell allocation.
- Relics stuck forever: if a relic hasn't moved in 8s and no path is possible, allow the brush to nudge it (a brush touching it shifts it 1 cell sideways).
- Each dig must be solvable. Describe the intended solution in a comment per generator.

---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat.

**Build priorities, in order:**
1. **The core verb's feel.** Tune it until it's satisfying on its own: acceleration curves, impact response, sound. Use the tuning numbers above as starting values.
2. **Readability.** Every danger telegraphs: a wind-up, a glow or a warning line. The player must always understand why they died.
3. **Juice that communicates:**
   - hit-stop of 40–80ms on big hits
   - screen shake scaled to impact
   - particles
   - popups for score, combos and "PERFECT"
   - WebAudio synthesized sounds for every important action: short envelopes, pitched by intensity
4. **Pacing:** a title card with one line of instructions (click/key to start), then a session with a clear beginning, escalation and finale, then an ending screen with stats and "R to replay".
   - Death restarts the current stage or wave instantly (under 1s).
   - Best score or time goes in localStorage, wrapped in try/catch.

**Technical:**
- Single `index.html`, under ~700 lines.
- The rAF loop is scheduled first, dt is clamped to 0.05, and every frame runs inside try/catch.
- 2D: vanilla JS + canvas, with the canvas scaled to fit the window (letterboxed).
- 3D: `<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script>` + `<script type="module">`, primitives only.
- First person: click to requestPointerLock. Show a "click to play" overlay and pause whenever the lock is released.

**Self-check before you finish:** re-read the "Must feel" list and "Pitfalls" above and confirm that each item is actually implemented (grep your own code). Fix any gaps, then syntax-check.
