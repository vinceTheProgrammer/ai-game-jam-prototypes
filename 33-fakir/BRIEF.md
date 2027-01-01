# FAKIR — seed "Fakir" (bed of nails, fire-walking ascetics)
**Fun hypothesis:** one button switches the body between two physics states with opposite strengths, and the levels ask for fast, expressive switching.
- **BALL:** heavy, fast, smashes things, dies on spikes.
- **FLAT:** a wide mat that spreads pressure. It lies safely on a bed of nails, glides and fits under low gaps.

**The moment we want:** rolling down a ramp as a ball, smashing through a cracked floor, spreading flat mid-air to drift over a spike field, landing softly on the nails, then popping back into a ball to roll on.

## Controls
- **A/D:** move or roll.
- **Hold SPACE (or hold LMB):** FLAT. Release: BALL.
- **W:** small hop, ball form only, 380 px/s upward, grounded only.
- No other buttons.

## Physics (gravity 1800 px/s²)
| | BALL | FLAT |
|---|---|---|
| Shape | circle r=15 | 84x14 rounded rect |
| Movement | accel 1500, max 540, rolls with slope acceleration (momentum matters), low friction | ground accel 700, max 240 |
| Falling | normal | gravity x0.22, terminal fall 150 px/s (glides); horizontal air control 900 |
| Vents and fans | no effect | pushed by vent updrafts (up) and fans (sideways) |

- **Morph:** takes 0.08s with a squash-stretch animation. Morphing from FLAT to BALL mid-air gives a small downward "slam" impulse of +250 px/s.
- **Morphing into a space too tight:** FLAT→BALL under a low ceiling is allowed (the ball is smaller). BALL→FLAT in a narrow vertical shaft is blocked, and the mat squishes back with a "thunk" and a shake.

## Tiles (24px grid)
| Tile | Effect |
|---|---|
| solid | blocks everything |
| spikes | kill BALL; FLAT lies on them safely (draw the nails poking through the mat) |
| cracked floor | BALL breaks it if vertical speed > 600 at impact, or horizontal speed > 450 into cracked walls. Debris particles, hit-stop 60ms. |
| low slit (20px gap) | only FLAT passes |
| narrow hole (36px wide, vertical) | only BALL passes |
| vent | upward wind column that lifts FLAT |
| fan | horizontal push on FLAT |
| crusher | slams down every 2s with a 0.5s shake telegraph. BALL dies; FLAT survives (pancake joke sound) |
| fire coals | BALL takes no damage while moving fast (>300) but burns when slow; FLAT burns (fire-walking: keep rolling!) |
| goal | a meditation mat at the room exit |

## Session
Handcraft 6 rooms as string maps, each about 50x20 tiles, with a camera following smoothly (lookahead in the movement direction).
1. **Crack and Nail:** smash a floor, then flat across spikes.
2. **Breath:** vents and gliding.
3. **The Slit and the Hole:** alternate forms rapidly.
4. **Coals:** momentum runs.
5. **Crushers and fans.**
6. **Finale, "The Collapsing Temple":** the room scrolls automatically upward as lava rises, mixing every element.

- **Ending:** "ENLIGHTENMENT", total time, deaths, best time.
- **Checkpoint:** each room start. Death puts you back at the room start in 0.4s.
- **Design each room so the intended route is clear.** Write the intended solution as a comment above each map, and verify every jump distance against the physics above (BALL hop height ≈ 380²/3600 ≈ 40px; a glide covers about 240px horizontally per 100px of fall).

## Must feel
- Morphing snaps with a squash animation and a soft "pff" sound (FLAT) or a "thock" (BALL).
- Rolling builds real speed downhill.
- Smashing through cracked tiles is hugely satisfying.
- Drifting flat is calm and floaty.

## Pitfalls
- Don't make FLAT a generic float. Its identity is spikes being safe and fitting under slits.
- No room may require pixel-perfect timing; windows must be at least 150ms.
- Collision with a rect and a circle as two shapes: use simple AABB for FLAT and circle-vs-tile for BALL, and resolve penetration robustly so the player never clips into walls on morph.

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
