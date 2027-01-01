# POLARITY (3D, first person) — seed "Fringe science"
**Fun hypothesis:** a magnet gun that never does damage itself. LMB tags a thing RED, RMB tags a thing BLUE. Opposite tags slam together, like tags shove apart. Every kill is a collision you arranged: two enemies smashed into each other, a crate fired across the room into a gunner, yourself yanked across a pit.
**The moment we want:** two brutes charge from opposite sides. RED on the left one, BLUE on the right one: a rising hum, a glowing line snaps between them, and they accelerate into each other with a CLANG, hit-stop and a shower of sparks. Then you tag a crate BLUE, the gunner RED, and the crate flies into him.

## Arena
- A rogue fringe-science lab: a warehouse 40x40m, dim with cold blue fog, humming machinery.
- Iron crates (1.2m cubes, taggable, heavy), a few steel pillars, 2 pits with a glowing void below (kill zone), Tesla coils (any TAGGED object within 3m of a coil gets zapped: instant death for enemies, 30 damage to you).

## Controls
- WASD 6.5 m/s, Space jump (7 m/s, gravity 20), pointer-lock mouse look.
- **LMB: tag RED, RMB: tag BLUE.** Raycast from the crosshair, max 30m, with a generous aim assist (anything within 3° of the crosshair counts). Visible bolt of colored light.
- Tags last 6s (the glow pulses faster in the last 1.5s). At most 4 tags exist; a 5th removes the oldest. 0.2s cooldown per button.
- **Shift (hold): ride the charge.** While a tagged object is under your crosshair (within 30m), you are pulled toward it at 18 m/s (a grapple). Release to let go with your momentum. Pulling toward a heavy enemy stops you 1.5m short.
- Scroll wheel or Q: nothing (keep the verb set small).

## Pairing rules (must be predictable)
- Each RED tag links to the NEAREST BLUE tag within 14m (and vice versa). A link is drawn instantly as a crackling line between them.
- Linked objects accelerate toward each other at 40 m/s² (cap 25 m/s). Heavy enemies (see below) do not move, so the partner flies to them.
- Two tags of the SAME color within 6m shove apart: 20 m/s² for 0.5s, then the repel ends.
- A lone tag with no partner does nothing but pulse (it's waiting).
- When linked objects collide: both tags clear. Impact damage = relative speed x 4 to each enemy involved. Crates take no damage and bounce.

## Enemies (box/capsule figures with glowing eyes)
| Enemy | HP | Behavior |
|---|---|---|
| grunt | 40 | walks at you (3.5 m/s), melee 15 after a 0.5s wind-up (arms raise) |
| gunner | 40 | keeps 12m away, fires slow energy orbs (9 m/s, visible, 0.7s charge glow), 12 damage |
| shielded | 60 | insulated shield in front: tags bounce off its front. Tag it from the side/back, or tag a crate and the crate hits it (crates ignore its shield) |
| heavy | 120 | huge, slow (2 m/s), cannot be moved by magnetism. Tag it and pull crates/grunts INTO it |
| finale: the Dynamo | 3 cores | a big machine in the arena centre with 3 exposed capacitor cores. Every 8s it flips ALL tags (RED↔BLUE) after a 1.5s rising whine and blue-white flash. Cores break only when hit by an object moving faster than 14 m/s. Grunts and gunners keep spawning |

- You: 100 HP, regenerating 8/s after 4s without damage.

## Session
- Title card: "POLARITY — LMB red, RMB blue. Opposites attract." Click to start.
- Wave 1 "Attraction": 6 grunts (learn: tag two grunts).
- Wave 2 "Payload": grunts + lots of crates.
- Wave 3 "Crossfire": gunners on catwalk ledges.
- Wave 4 "Insulation": shielded + Tesla coils.
- Wave 5 "Mass": heavies.
- Finale: the Dynamo.
- Ending: the lab goes dark except a flickering bulb; stats: collisions, best multi-kill, time.
- Death restarts the current wave.

## Must feel
- The snap: a rising hum as linked objects accelerate, then a metallic CLANG with 60ms hit-stop, sparks and shake scaled by impact speed.
- Red and blue are instantly readable: emissive glow on the tagged object, a colored point light is optional, the link line is bright.
- Shift-grapple feels like being thrown: strong FOV kick (+8) during the pull.
- Chaining: a collision that knocks a third tagged object into its partner counts as a combo ("x3 CHAIN").

## Pitfalls
- Objects must not tunnel through walls or the floor: clamp to arena bounds and resolve simple sphere-vs-box pushes.
- Enemy pathing can be simple: steer toward the player and avoid pits unless flung.
- Cap speed so pairs don't explode off-screen; collisions are sphere overlaps with radius ~0.7m (crates 0.9m).
- The link line must appear the same frame the second tag lands, so the player sees the consequence before it happens.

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
