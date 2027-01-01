# LUNA 23 (3D, third person) — seed "Luna 23" (a Soviet sample-return probe that tipped over on landing)
**Fun hypothesis:** low-gravity tether swinging. You fire a tether, hang from rocks, swing in slow lunar arcs and release at the apex to fly over ridges. It's a movement toy with oxygen as gentle pressure, ending in a physical finale: winching the tipped probe upright.
**The moment we want:** sailing over a crater rim in silence with Earth overhead, re-tethering mid-air to a boulder, and swinging round it into a soft dusty landing beside an oxygen canister.

## World
- Grey moon heightfield (a 160x160 plane with noise and crater bowls), rocks and boulders (dodecahedra), tall jagged spires for anchors.
- A black sky with stars and a big blue-white Earth. Hard directional sunlight with long shadows.

## Controls (third-person)
- Pointer lock, mouse orbit camera behind the astronaut (a white capsule with a gold visor).
- **Movement:** WASD bounding walk; Space jump (strong, floaty).
- **LMB:** fire the TETHER toward the crosshair (a raycast against terrain and rocks, max 35m). It attaches with a clack and a spark.
  - Hold LMB to stay attached; release to detach.
  - While attached: W/S reel in and out (6 m/s); A/D pump sideways to build the swing.
- **RMB:** thruster puff (costs O2).

## Physics
- Gravity 3.2 m/s² (lunar-feeling but not sluggish). Air control is weak (2 m/s²).
- **Rope:** a position-based constraint. If the distance to the anchor exceeds the rope length, project the position back onto the sphere and remove the outward velocity component. This gives natural pendulum swings.
- **Landing:** impacts over 12 m/s cost a little O2 (suit strain), shake the camera and puff a large dust ring.
- **Oxygen:** 100 units, draining 1/s; thruster costs 5 per puff. O2 canisters (+35) glow cyan.
- At 0 O2: the vision fades, then restart the stage.

## Session
A short mission with a radio voice as text lines from "Mission Control" at the top, one line each.
1. **Crevasse:** tether across a gap to a canister.
2. **Spire Garden:** chain swings between spires over a deep chasm.
3. **Samples:** grab 3 sample cores (glowing cylinders) placed on crater walls, climbing out using tethers.
4. **Solar Flare:** a flare front sweeps across; reach shadowed cave mouths in time (the sky reddens and the HUD warns).
5. **Finale:**
   - The tipped Luna 23 probe lies in a crater.
   - Tether the probe's top to a boulder BEHIND you, so you are the winch, then reel in. The probe rotates upright (a hinge-like pivot driven by the rope tension).
   - It launches, and you tether onto it and ride it to orbit.

- **Ending:** Earth rising, with stats: time, O2 used, longest swing (meters travelled while tethered).

## Must feel
- The pendulum swing is smooth and readable. Draw the tether as a line with slight sag when slack.
- Releasing at the apex gives a great arc.
- Dusty landings.
- Silence punctuated by suit breathing (filtered noise loop) and clacks.

## Pitfalls
- The rope must never explode or jitter: constraint projection only, no springs with high stiffness.
- The camera must not clip into terrain: clamp its height above the ground.
- The probe-righting finale must be simple and robust: animate its tilt angle toward upright proportional to reeling while tension holds.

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
