# DIQUÍS (3D, third person) — seed "Coto 47" (pre-Columbian site in Costa Rica's Diquís delta, famous for giant stone spheres)
**Fun hypothesis:** you guard a giant stone sphere (2m across). It's a boulder with real momentum: push it to build speed and it flattens raiders; jump ON it and run on top (log-rolling balance) to ride it fast; let it go down slopes. The sphere is weapon, vehicle and shield. Raiders want to steal it or smash you.
**The moment we want:** you sprint on top of the sphere down a hillside, raiders scattering; you hop off at the last second, the sphere ploughs through a line of them into a stone wall with a huge crack, and you land and push it back into play.

## Scene
- three.js, third-person camera 8 behind/4 above the player, looking at the player. Jungle plateau terrain with gentle slopes (height function), palm silhouettes (cylinders + cones), stone walls (boxes). Golden late-afternoon light, soft fog.

## Controls
- **WASD** move (6 m/s), camera-relative. **Mouse** (pointer lock) orbits the camera. **Space** jump (4.5 m/s up, gravity 14).
- **Pushing:** walking into the sphere pushes it (transfers force: sphere accel 6 m/s² in your direction). The sphere rolls with simple physics: velocity, slope gravity (g * slope), rolling friction 0.4/s, bounces off walls (restitution 0.5), visible rotation (rotate around the axis perpendicular to velocity).
- **Riding:** jump onto the top of the sphere: you stand on it; WASD now accelerates the sphere (9 m/s², max 18 m/s) but you must keep balance: a balance meter drifts with speed changes and turning; stay centered by counter-steering (A/D). Falling off = a tumble (1s).
- **E: kick** (when next to the sphere): a strong impulse (8 m/s) in the camera direction.

## Enemies
- **Raiders** (red capsules) run at you with clubs (0.5s wind-up); the sphere at > 5 m/s flattens them (ragdoll-fling: they fly off).
- **Haulers** try to rope the sphere (a rope line appears) and drag it toward the jungle edge (red zone). If it reaches the edge, the stage fails. Knock haulers down or push against them.
- **Shield wall** (finale phase): raiders with big wooden shields in a line: needs a fast sphere (> 10 m/s) to break through.
- **Catapult** on a hill throws rocks (landing marker 1s).

## Objective/stakes
- HUD: "Crush raiders 7/12" and the sphere's distance from the red edge zone; HP bar. A fixed sphere-marker icon shows the sphere's direction when off-screen. Raiders who lose the sphere run toward you.

## Session
- Title: "DIQUÍS — WASD, mouse to look, Space to jump on the sphere, E to kick." Click/Space to start.
- Stage 1 "Plateau": flat; 8 raiders arrive in twos. Learn pushing/kicking.
- Stage 2 "Hillside": slopes; ride the sphere downhill.
- Stage 3 "Haulers": rope-stealers.
- Stage 4 "Terraces": walls and catapults.
- Finale "The Shield Line": a shield wall guards the chief; three breakthroughs at speed to win.
- Ending: stats: crushed, top speed, ride time, time. Death = restart stage.

## Must feel
- Weight: the sphere accelerates slowly and is terrifying at speed: rumble sound scaled with speed, dust trail, camera shake near it.
- Impacts: hit-stop 60ms, raiders flung high, a deep stone thud.

## Pitfalls
- Keep physics simple: the sphere is one point with radius 1 on a heightfield; no physics engine.
- The balance minigame must be forgiving (a generous meter); riding should feel thrilling, not precise.
- Never let the sphere get stuck: if it's stopped against a wall for 3s, it gets a small roll away.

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
