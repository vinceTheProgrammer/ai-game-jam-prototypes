# DOORMAN (3D, first person) — seed "Open Doors" (film)
**Fun hypothesis:** you have no gun. You have every door in the building: look at any door and click to SLAM it shut or BLOW it open, from any distance in line of sight. A slamming door crushes whoever is in the frame; a door blown open knocks back whoever is behind it; a shut door blocks bullets; an open door to the flooded boiler room or the guard-dog kennel lets THEM in. One verb (toggle a door) is weapon, shield, trap and path.
**The moment we want:** three thugs run down the corridor toward you; you slam the first door in the leader's face (crunch), blow open the side door so it smacks the second into the wall, and as the third rounds the corner you open the kennel and let the dogs sort him out.

## Scene
- three.js first person, eye height 1.6m. A hotel/apartment interior built from boxes: corridors 3m wide, rooms, lobbies, stairs are ramps. Doors are hinged boxes (1.2m wide, 2.2m tall) that swing 100° on a pivot. Warm hallway lamps (point lights, max 6), dim ambient, carpet colors per floor.

## Controls
- **WASD** move (4.5 m/s), **mouse** look (pointer lock). **Shift** sprint (7 m/s).
- **LMB on a door (aimed within 25m, crosshair turns yellow): toggle.** Open → slams shut in 0.12s; closed → blasts open in 0.12s. Each door has a 1.5s cooldown (a small ring on the crosshair).
- **RMB on a door: lock/hold** it shut for 4s (it glows blue; enemies must break it: 3 kicks).
- Slam physics: anything in the door's swept arc takes a hit (thug: 1 slam = down for 3s, 2 = out; "CRUNCH"). Blast-open pushes anyone within 1.5m on the far side 4m away (into walls = stun, over railings = out).

## Enemies
- **Thugs**: walk/run toward you, punch at 1.5m (0.5s wind-up, 15 damage). Pathfinding: simple waypoint graph through doorways (closed doors block their path; they try to kick them open, 2 kicks).
- **Gunmen**: stop at range and shoot (red laser sight 0.8s before firing, 20 damage); closed doors block shots.
- **Brutes**: ignore slams once (shoulder through), need 2 slams or a blast over a railing.
- Environment doors with surprises: **kennel** (dogs attack the nearest person, including thugs, and you if close), **boiler** (steam blast in the corridor in front of it for 3s), **elevator** (opens onto an empty shaft on some floors: a blast-open pushes enemies in).

## Objective/stakes
- HUD: "Reach the roof: floor 2/5" + enemies remaining on this floor; HP 100 (regen 5/s after 4s). Each floor: survive the wave, then the stairwell door unlocks (shown by a green light + arrow on the HUD compass).
- Stuck enemies (no path for 8s) teleport to a spawn near a door close to you.

## Session
- Title: "DOORMAN — click any door you look at to slam it or blast it open. Right-click to lock." Click/Space to start.
- Floor 1 "Lobby": thugs only, lots of doors; learn slamming.
- Floor 2 "Corridors": gunmen; doors as shields.
- Floor 3 "Kennels": animal doors to release.
- Floor 4 "Boiler Level": steam doors, elevator shaft.
- Finale "Penthouse": the boss (a big brute with a steel door as a shield) and waves; slam him 3 times while his shield is turned (he swings it to block one side; doors behind him).
- Ending: stats: slams, crunches, doors used, time. Death = restart floor.

## Must feel
- The slam: a huge wooden CRACK with bass, door bounces slightly at the end, dust particles, hit-stop 70ms on a body.
- Aiming at doors: the targeted door gets a subtle outline/highlight (emissive), so the verb is always readable.

## Pitfalls
- Enemies must path through doorways reliably: keep the floor layout a simple grid of rooms and corridors with waypoints.
- Keep the door count moderate (about 12 per floor) and light count low for performance.

---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat. Recent picks (Zid, Meter, Route 93, Bell, Frequency) each took ONE familiar physical feel and bent it with a twist the player feels in their hands or eyes.

**Round 7 lessons (the player's verdicts):** the best one (Tinea) had ONE verb that solved many situations (fold = dodge + drop + escape), so hard moments felt mastered and deaths felt fair. Others failed on: a concept that sounded great but whose moment-to-moment loop wasn't fun; an unclear objective/motivation (always show the goal and what's at stake on screen); a SOFTLOCK (an enemy out of reach of the core verb); a power fantasy that got shallow (give enemy types that each demand a different use of the verb).
- **No softlocks:** every enemy and objective must be reachable/beatable with the core verb from anywhere it can be. Enemies that get stuck or stranded walk back toward the player or are removed after 8s. If the stage hasn't progressed for 30s, help arrives (e.g. the last enemies come to you).
- **Objective always on screen:** a short HUD line saying what to do now and a progress bar/counter.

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
