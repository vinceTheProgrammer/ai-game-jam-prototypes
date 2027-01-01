# FLOE (2D, side view) — seed "MS Hans Hedtoft" (a ship lost to an iceberg)
**Fun hypothesis:** a slingshot leap across bobbing, tilting ice floes. Aim and fling yourself from floe to floe (like Oak Fling's fling, which playtested well). Where you land matters: land near a floe's edge and it tips; too far and it flips you into the freezing sea. Rescue survivors stranded on the floes before the ship goes down, and carry them back, each one making you heavier.
**The moment we want:** you're carrying two survivors, so your arc is short and heavy. You land on a small floe's very edge, it dips alarmingly, you scramble a step toward its centre and it bobs level again. Then one more leap to the rescue boat.

## Screen
- 960x540 letterboxed, side view. A dark sea along the bottom third with a wavy surface; ice floes float on it. The sinking ship on the right, the rescue boat on the left. Snow falling, northern lights above.
- The level is wider than a screen (about 3 screens); the camera follows you horizontally.

## Controls
- **Hold LMB anywhere, drag back, release: LEAP.** The launch vector = drag vector reversed, power clamped (max launch speed 700 px/s). Show an arc preview of the first ~40% of the trajectory.
  - Carrying survivors reduces launch power by 15% each (max 3 carried), and the preview shortens visibly.
- **A/D: shuffle** along a floe (80 px/s) to rebalance.
- You can only leap while standing on something (no air jumps).

## Floe physics (simple, stable)
- Each floe = a rigid plank (width 80–220px, height 20px) with a vertical position y and tilt θ.
  - Buoyancy spring toward the waterline (with the waves), damping.
  - Torque = (your x offset from the floe centre) x (your weight: 1 + 0.5 per carried survivor) x k, plus a restoring torque −kθ·θ, damping.
  - Landing adds an impulse proportional to your landing speed (the floe dips).
- |θ| > 0.55 rad → you slide off into the water. Smaller floes tip more easily.
- Floes drift slowly with the current and bump each other (simple 1D push).

## Water
- Falling in: you swim slowly (60 px/s) for 3s with a freezing vignette closing in; climb onto any floe you touch. After 3s you go under → restart the stage. Carried survivors are lost back to where you found them.

## Survivors
- Stranded on floes, waving. Touching one picks them up (they cling to your back, visible). Reaching the rescue boat drops them all off (+score x count: 100, 250, 450 for 1/2/3 at once).
- Each stage: rescue at least N survivors before the ship sinks (a timer shown as the ship slowly settling lower).

## Hazards
- Orcas: a dorsal fin circles, then bumps a floe from below (0.8s warning: the fin vanishes, bubbles) giving it a big tilt kick.
- Calving: icebergs drop ice chunks (shadow warning 1s) that smash small floes.
- Waves: in the storm stage, big swells (visible rolling crests) tilt everything.

## Session
- Title: "FLOE — drag back and release to leap. Don't tip." Click to start.
- Stage 1 "Harbour": calm, big floes, 3 survivors.
- Stage 2 "Current": floes drift faster, smaller.
- Stage 3 "Orcas".
- Stage 4 "Storm": big waves, calving berg.
- Stage 5 "Going Down" (finale): the ship's tilting deck is part of the level; last survivors at the stern as it sinks.
- Ending: dawn, the rescue boat full; stats: rescued, swims, best carry, time.
- Death restarts the current stage.

## Must feel
- The leap: a satisfying pull-back tension sound, a whoosh; squash-and-stretch on landing.
- Floes dip and bob with a splash and water droplets when you land; the tilt is visible and readable.
- Carrying survivors feels heavier: slower shuffle, lower arc.

## Pitfalls
- Stability: clamp dt, clamp angular velocity, and don't let floes sink permanently.
- The player standing on a tilted floe must slide along it naturally (gravity along the slope) but friction should hold them when |θ| < 0.25.
- The arc preview must match the real physics exactly (same gravity 900 px/s²).

---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat. Recent picks (Zid, Meter, Route 93, Bell, Frequency) each took ONE familiar physical feel and bent it with a twist the player feels in their hands or eyes.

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
- Overlays (title, pause, ending) must be `position:fixed; inset:0; z-index:10` so they sit ABOVE the canvas (a round 6 build shipped with its title stuck behind the canvas). Start the game on a click anywhere OR Space/Enter. Never make starting depend on pointer lock succeeding.
- Test hooks (keep them): expose the main state object as `window.G`, and the backquote key (`) skips to the next stage/wave.
- The builder cannot playtest, so tune generously: every stage must be beatable by a first-time player within 2-3 tries. When unsure, make enemies slower, windows wider and hazards rarer.
- Single `index.html`, under ~700 lines.
- The rAF loop is scheduled first, dt is clamped to 0.05, and every frame runs inside try/catch.
- 2D: vanilla JS + canvas, with the canvas scaled to fit the window (letterboxed).
- 3D: `<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script>` + `<script type="module">`, primitives only.
- First person: the start click both starts play AND calls requestPointerLock (wrap it, ignore failure). Once the lock has been acquired, releasing it pauses with a "click to resume" overlay. Mouse look uses movementX/Y while locked.

**Self-check before you finish:** re-read the "Must feel" list and "Pitfalls" above and confirm that each item is actually implemented (grep your own code). Fix any gaps, then syntax-check.
