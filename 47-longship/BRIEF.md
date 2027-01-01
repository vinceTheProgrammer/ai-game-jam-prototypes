# LONGSHIP (3D, third person) — seed "Olaf I of Denmark" (Viking-age Scandinavia)
**Fun hypothesis:** you row a Viking longship with two buttons: LMB pulls the port oars, RMB the starboard oars. Both together surge forward, one side turns. Pull on the drummer's beat for full power. Then use the ship itself as the weapon: ram enemy hulls at speed, or rake past them to snap their oars.
**The moment we want:** an enemy warship turns broadside. You drive four perfect strokes on the beat, "HEAVE!", the ship surges, you correct with a single starboard stroke, and your prow punches through its hull: splinters, hit-stop, a roar from your crew.

## World
- A cold fjord: dark water plane with gentle swells (vertex-animated or bobbing), grey cliffs, rocks, mist. Third-person chase camera 12m behind, 6m up, lagging slightly on turns.
- Your ship: a long hull (box-ish primitives), dragon prow, 8 oars per side that visibly sweep on each stroke, a drummer at the stern.

## Controls
- **LMB: port stroke. RMB: starboard stroke.** Each press = one stroke (0.45s oar sweep animation). Holding does nothing extra.
  - Both within 0.12s of each other = forward stroke: +2.5 m/s forward impulse (perfect), +1.2 (off-beat).
  - Single side = turn stroke: +0.35 rad/s angular velocity toward the opposite side, plus a little forward (+0.6 m/s).
- **S (hold): backwater** (brake to a stop quickly, −3 m/s² ).
- Drag 0.35/s on forward speed, angular damping 1.5/s. Max speed 14 m/s.
- **The beat:** the drummer hits at 80 BPM. A HUD ring contracts onto each beat and the drum flashes. A stroke within ±120ms of the beat = "HEAVE!" (perfect). Keep 4 perfect strokes in a row to go to the faster 100 BPM "battle rhythm" (higher top speed 18 m/s); missing a beat drops back.

## Combat
- **Ram:** your prow hitting an enemy hull: damage = your speed x (angle factor: 1.0 perpendicular, 0.3 glancing). Warships have 30 HP, so ~12 m/s perpendicular kills. A kill breaks the ship in two (halves tilt and sink).
- **Oar rake:** passing alongside an enemy within 3m at >7 m/s snaps their oars on that side: they can only turn in circles for 6s. Your own oars also break if THEY rake you (−50% power for 5s).
- **Being rammed:** you take damage by the same formula. Your hull: 100 HP.

## Enemies
| Enemy | Behavior |
|---|---|
| skiff | small, fast (10 m/s), fragile (10 HP); tries to ram your sides |
| warship | equal to you (30 HP); circles for a broadside ram |
| archer ship | keeps distance, fires arrow volleys: a shadow circle marks where they land (1.2s); hits kill crew → −10% stroke power each (max −40%) |
| finale: the Iron Dragon | a huge flagship with an iron-clad prow (ramming its front hurts you). Rake both its oar banks first (it goes dead in the water), then ram its side 3 times |

## Session
- Title: "LONGSHIP — LMB port oars, RMB starboard. Row on the drum." Click to start.
- Stage 1 "Fjord": no enemies; row through 6 buoy gates before a timer (learn rowing and the beat).
- Stage 2 "Skiffs": a raid of skiffs.
- Stage 3 "Skerries": rocks and fog, warships.
- Stage 4 "Arrows": archer ships plus warships.
- Stage 5 "The Iron Dragon": night, burning wrecks on the water.
- Ending: the longship rows home at dawn; stats: rams, rakes, perfect strokes %, time.
- Death restarts the current stage.

## Must feel
- Each stroke surges the ship: the bow lifts slightly, a wake burst and a splash sound per oar bank.
- The drum thump and the crew's "HEY!" on perfect strokes.
- Ramming: a deep crunch, splinter particles, 70ms hit-stop, camera shake.

## Pitfalls
- The beat indicator must be unmistakable, and off-beat strokes must still work (just weaker).
- Ship physics are arcade: position, heading, speed, angular velocity. No real hydrodynamics.
- Rocks and cliffs: simple circle colliders that bounce you with damage scaled by speed.
- Keep enemy AI simple: steer to an intercept point, ram, then circle away.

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
