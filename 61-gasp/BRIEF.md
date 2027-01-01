# GASP (2D, top-down tidal flats) — seed "Ichthyostegalia" (the first fish-like tetrapods crawling onto land)
**Fun hypothesis:** you're a lobe-finned fish 370 million years ago. In water you're fast and hunted; on land you're safe from the big fish but slow, and you dry out. The single verb is the FLOP-LUNGE: hold to coil, release to launch in the aimed direction. It's how you cross mud between pools, snap insects, escape a predator's jaws, and bash rivals. The TIDE goes in and out in real time, so the map itself breathes: pools connect, shrink, strand predators.
**The moment we want:** a huge armored fish chases you across a pool. You coil, launch onto the mud bank, flop twice across the dry flat, snatching a dragonfly mid-air, and dive into a tiny pool the tide just refilled while the predator thrashes, stranded, behind you.

## Screen
- 960x540 letterboxed, world about 2x2 screens (camera follows). Tidal flats: water (blue, animated ripples) vs mud (brown) vs rocks (grey, solid). Water coverage comes from a height map: water where height < tide level. The tide level oscillates (period 40s) and the HUD shows a tide gauge with an arrow (rising/falling).

## Controls
- **Mouse: aim.** In water the fish swims toward the cursor (240 px/s, smooth turning, tail animation).
- **Hold LMB: coil** (up to 0.6s; the fish bends into a C, a power arc shows the landing spot). **Release: LUNGE** in the aim direction: distance 60–220px by coil time. In water the lunge is a speed burst (dodge/attack); on land it's the only way to move (hop arc with a shadow).
- The lunge snaps anything small at the landing point (insects, little fish) and bashes rivals.
- On land you slowly lose moisture (meter drains 100 → 0 in 10s); at 0 you start losing HP. Water refills it instantly.

## Creatures (each uses the lunge differently)
- **Insects** (dragonflies over mud, beetles on mud): food; catch with a lunge that lands on them (dragonflies must be caught mid-hop: they're airborne targets).
- **Small fish** (schools in pools): food, caught by lunge bursts in water.
- **Placoderm** (armored predator, big): hunts you in water (telegraph: jaw opens 0.6s before the bite), can't go on land; when the tide drops it can get stranded in a shrinking pool (it thrashes and later dies; bonus).
- **Sea scorpion** (eurypterid): walks on mud AND swims slowly; claw snap with a 0.5s tell; a lunge into its side flips it (vulnerable 2s; a second lunge kills).
- **Rival tetrapods** (same as you): compete for food; bash them into placoderm pools.

## Objective/stakes
- HUD: "Eat 12 / grow" food bar, moisture meter, HP 3, tide gauge. Full food bar = GROW (you get bigger, lunges go further and you can bite medium prey) and the stage exit (a river mouth) highlights with an arrow.

## Session
- Title: "GASP — mouse to swim, hold and release to lunge. Don't dry out." Click/Space to start.
- Stage 1 "Shallows": small fish and insects; learn lunging on land.
- Stage 2 "Predator Pool": a placoderm.
- Stage 3 "Low Tide": the tide goes out far (fast cycle, 25s), strand the predators.
- Stage 4 "Scorpion Flats": sea scorpions.
- Finale "The Storm Surge": a big wave cycle: escape inland from the surge and its placoderms while growing to full size.
- Ending: stats: food, predators stranded, longest lunge, time. Death = restart stage.

## Must feel
- The coil-and-release: tension sound rising, squish on landing, mud splash particles; an airborne hop with a growing shadow.
- The tide is visible and dramatic: water edges animate smoothly; stranded predators thrash.

## Pitfalls
- Render the water with a coarse grid (e.g. 48x27 cells per screen) and smooth edges; recompute each frame from the height map.
- Food must respawn; never leave the player without a way to finish.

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
