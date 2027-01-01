# RIFT (2D, top-down) — seed "Aden Ridge" (a spreading mid-ocean ridge)
**Fun hypothesis:** slash the ground open. Drag a line with the mouse and the earth splits along it into a magma-filled rift: whatever stands on it falls in, whatever is near it gets shoved away. A few seconds later the rift SLAMS shut and crushes anything on the seam. Two kill windows per slash: the opening and the closing.
**The moment we want:** a pack of crawlers rushes you. You slash a line through the pack: half fall into the magma, the rest are thrown aside. Leapers jump the rift toward you, land on the seam just as it slams shut, and are crushed.

## Screen
- 960x540 letterboxed, a cracked basalt plain seen from above, with scattered rocks.

## Controls
- **WASD: move** at 200 px/s (light inertia).
- **Space: dash** 140px in 0.15s (hops over open rifts), 2s cooldown.
- **LMB drag: draw a fault.** Press to set the start, drag to the end (length clamped to 320px), release to split.
  - While dragging, show a preview crack and a faint knockback zone (80px either side). If the line crosses the player, the preview tints red.
  - Release: the rift opens to 60px wide over 0.3s. Entities in the opening zone fall in (enemies die; falling flash and scream). Entities within 80px of the line are shoved perpendicular away at 500 px/s (decaying).
  - The player standing on the line is shoved to the nearer side instead of falling (leniency).
  - The rift stays open 3.5s (it glows brighter in the last 0.6s as a warning, with rumble), then snaps shut over 0.12s: anything standing on the seam takes crush damage (kills normal enemies, 1 HP to you); things within 60px get pulled toward the seam.
  - Max 2 open rifts; a 3rd closes the oldest early. 0.6s cooldown between slashes.
- Open rifts block walking for everyone (except leapers and your dash).
- Two crossing rifts carve an island; trapped enemies pace inside.

## Enemies
| Enemy | Behavior |
|---|---|
| crawler | runs at you (140 px/s), melee after a 0.4s rear-up |
| leaper | when it meets a rift, jumps it (0.5s airborne, shadow shown). If a rift closes under it during landing, it's crushed |
| burrower | travels underground as a visible dirt ripple, surfaces to attack after 0.6s of warning dust. A rift across its path exposes and kills it |
| brute | too heavy to shove; only falling in or crushing kills it |
| spitter | stays back, lobs magma globs (shadow marks landing, 0.8s) |
| finale: the Leviathan | a huge worm moving underground. It breaches in a telegraphed circle (1s). If an open rift crosses the breach point, it is burned and stunned for 3s with its head on the surface; crush its head with a closing seam. 3 crushes kill it |

- You: 5 HP. Brief invulnerability after a hit.

## Session
- Title: "RIFT — drag to split the earth." Click to start.
- 5 stages, each a set of waves (~60–90s): 1 "Faults" (crawlers), 2 "Leap" (+leapers), 3 "Under" (+burrowers), 4 "Mass" (+brutes, spitters), 5 "Leviathan".
- Ending: the plain cools into a scarred map of all your rifts; stats: fell, crushed, best multi-kill, time.
- Death restarts the current stage.

## Must feel
- Release = a violent crack: big shake, rock chunks flying, magma glow lighting the edges.
- The slam shut: dust burst, thump, 60ms hit-stop when it crushes something.
- Enemies visibly tumble and fall (shrink + fade into the magma).
- Multi-kills popup "x5 QUAKE".

## Pitfalls
- Collision against rifts: treat each open rift as a thick line segment; entities can't enter unless pushed or leaping.
- The preview must exactly match the result (same line, same zones).
- Keep numbers generous early; stage 1 should feel like a power fantasy.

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
