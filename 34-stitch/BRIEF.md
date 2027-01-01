# STITCH — seed "I. & R. Morley" (a hosiery and knitting manufacturer)
**Fun hypothesis:** you are a needle that trails thread. Cross your own thread to close a loop, and everything inside gets cinched and popped. Big loops around many enemies give multiplied score. It's fast, swoopy and expressive.
**The moment we want:** looping a whole cloud of moths in one swoop, the thread yanking tight with a satisfying zip, and a x6 popup.

## Controls
- The needle always moves forward at 300 px/s and steers toward the mouse cursor (max turn rate 5.5 rad/s, so loops need planning).
- **Hold LMB:** "haste", 1.7x speed and a tighter turn rate (7.5 rad/s), but it burns thread length (120 px/s of max length, regenerating at 60 px/s when released).

## Thread
- The thread is the trail of the needle's positions: a polyline of points every 6px, with total length capped at the current max (starting at 900px).
- When the newest segment intersects any older segment (skip the last 12 segments), a LOOP closes. The polygon is the points between the intersection and the needle.
- If its area is over 1800 px²:
  - Every enemy inside takes 1 cinch.
  - The loop flashes, then shrinks to its centroid over 0.2s (the "yank").
  - Score per enemy x the number of enemies in that loop (a combo multiplier).
  - The thread behind the loop is consumed: the tail is cleared, so you start fresh.
- Draw the thread as a soft colored yarn line that brightens near the needle.

## Enemies
| Enemy | Behavior |
|---|---|
| moth | drifts in flocks (boids), 1 cinch |
| beetle | slow, armored: 2 cinches, shell cracks visibly after the first |
| scissors | hunt your thread, not you. Touching the thread CUTS it there (snip sound): everything older than the cut falls away. |
| pin | static hazard. Needle touching it = damage. Pins can sit inside loops harmlessly. |
| spool-spider | shoots sticky web blobs at the needle (slow you 50% for 1s) |

- The needle hitting a moth, beetle or spider head-on = damage: you lose 1 of 4 HP, with 1s invulnerability and a blink.
- So you loop enemies; you don't ram them.

## Session
5 "patches" of a quilt. Each patch is an arena with its own fabric pattern background. Clear each patch's quota of cinches (20, 30, 40, 50, 60) while waves spawn. Max thread grows by 150 per patch.
1. moths
2. beetles
3. scissors
4. pins and spiders
5. everything
- **Finale, "QUEEN MOTH":** 12 cinches required. She's too big for small loops (only loops with area > 20000 count on her). She summons moth swarms and scissors.
- **Ending:** all the patches stitched together into a quilt, with stats (biggest combo, loops).

## Must feel
- The loop-close "zip" sound rises in pitch with the combo size.
- The yank animation.
- Screen shake scaled to the combo.
- Smooth, fast steering.

## Pitfalls
- Intersection detection must be robust (segment-segment test) and cheap (at most ~200 segments).
- No false loops from tiny jitter: keep the area threshold.
- Don't let the needle leave the arena: soft-bounce off the edges with a turn.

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
