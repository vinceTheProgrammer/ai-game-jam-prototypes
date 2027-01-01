# TRIPWIRE — seed "Distance between two parallel lines" (geometry)
**Fun hypothesis:** you pilot TWO drones at once, one with WASD and one following the mouse, and a laser beam connects them. The beam is your weapon, and its power depends on distance:
- short = white-hot and deadly
- long = wide reach but dim red

Sweeping it through swarms like a giant scythe, then pinching it short to burn a brute, is the dance.
**The moment we want:** the drones spread wide and whip the beam through fifty swarmers in one arc, then snap together to melt the armored brute charging you.

## Controls
- **Drone A:** WASD (accel 2200, max 380 px/s, slight drift).
- **Drone B:** follows the mouse cursor with max speed 560 px/s and smoothing, so it has weight and isn't a teleport.
- **Beam:** segment A–B, active if the length is 40–520px.
  - Damage per second = 900 * (120 / max(length, 120)).
  - Color goes from white (short) to yellow to red (long). It hums, with pitch by intensity.
  - Length over 520 = beam off (a dashed gray line).
- **Hold SPACE: OVERCHARGE.** 3x damage and a thicker beam, but both drones move at 50% speed and HEAT builds (meter). Full heat = beam shuts off for 2.5s (steam particles).
- Enemies touching a drone deal 1 damage (the drones share 6 HP).

## Enemies (geometric shapes)
| Enemy | Behavior |
|---|---|
| swarmer | tiny triangle in flocks of 10–30, 20 HP (the beam melts them) |
| brute | big hexagon, 900 HP, slow. Pushes back against the beam; needs a short, hot beam held on it |
| breaker | zigzags. If it touches the beam it SNAPS it (beam off 1.5s, both drones shocked for 0.5s). Kill it with a beam endpoint sweep or avoid it |
| mirror | diamond. The beam passing through it is reflected and blocked. Swing around it |
| spitter | keeps distance and shoots slow orbs at the drones, with a telegraph glow |

## Session
8 waves (about 40s each), then the finale.
- **Finale, "THE HIVE":** a big boss with 4 rotating armor plates. The beam can only damage the core through the gaps as the plates rotate, and it keeps releasing swarms.
- **Ending:** stats: kills, best single-sweep kill count, time.

## Extra
- **"Sweep counter":** kills within one continuous beam-on period pop a growing number ("x47 SWEEP").

## Must feel
- The beam crackles with particles where it touches enemies.
- Swarmers die in satisfying confetti bursts.
- Hot vs long beam is visually obvious.
- Controlling both drones feels like conducting.

## Pitfalls
- Segment-vs-circle collision for the beam must be efficient (hundreds of swarmers: use simple math, no allocations in the loop).
- Drone B must not snap instantly to the cursor; it has max speed.
- Clamp both drones inside the arena.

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
