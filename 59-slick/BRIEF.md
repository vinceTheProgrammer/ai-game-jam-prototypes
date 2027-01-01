# SLICK (3D, first person) — seed "Whale oil"
**Fun hypothesis:** you carry a whale-oil sprayer (a hand pump that spits a long arc of oil) and a flint striker. Oil on the floor is a slick: anyone running on it slides helplessly (including you: you can surf it for speed); oil on an enemy makes them flammable; a spark lights everything connected. One fluid drives movement, control and a big fiery payoff, and fire spreads along connected oil, so WHERE you paint it is the strategy.
**The moment we want:** a pack of cultists charge across a courtyard. You hose a long slick in their path: the front runners skid and pile up, you surf away across your own oil, then flick a spark back into the slick and the whole pile goes up in a roaring line of flame.

## Scene
- three.js first person, eye 1.6m. A night harbor town: cobblestone courtyards, docks, warehouses, crates and barrels (boxes/cylinders). Moonlight blue ambient, lanterns (few point lights). Oil = dark glossy decals (flat circles on the ground, slightly shiny, max 400, pooled/merged by proximity). Fire = additive orange billboards + one flickering point light per fire cluster (cap 4 lights).

## Controls
- **WASD** move (5 m/s), **mouse** look (pointer lock).
- **Hold LMB: spray oil** in an arc (droplets are ballistic, speed 12 m/s, gravity 9.8): each landing drop makes a slick puddle (r=0.7m). Tank 100, drains 25/s, refills from oil barrels (walk into one, +100) and slowly (3/s).
- **RMB: flick a spark** (a fast bright projectile, 30 m/s, straight). It ignites oil on touch. Unlimited, 0.5s cooldown.
- **Slicks:** moving on oil = low friction (velocity kept, steering 20%): for you that's a surf (speed builds up to 9 m/s when moving); for enemies running = they slip (knockdown 1.5s, slide along their velocity).
- **Fire:** burning oil spreads to touching puddles every 0.1s; each puddle burns 4s; anyone inside takes 30 damage/s and oiled enemies catch fire (they run screaming and spread fire to puddles they cross). You take fire damage too.

## Enemies
- **Cultists**: run at you with hooks (0.5s wind-up, 15 damage). 40 HP.
- **Lanterns**: cultists carrying lanterns: if they slip on oil, they ignite it themselves (danger near you; an opportunity far away).
- **Bucket men**: throw water that extinguishes fire in an area (telegraphed by a raised bucket 0.6s); kill them first.
- **Harpooner** (finale): throws harpoons from a ship deck (red line 0.8s).

## Objective/stakes
- HUD: "Burn the cult's ship: 0/3 fuses" or "Survive wave 2/3" + oil tank, HP 100 (regen after 4s). Enemies idle 8s path toward you.

## Session
- Title: "SLICK — hold left mouse to spray oil, right mouse to spark it. Oil is slippery. Fire spreads." Click/Space to start.
- Stage 1 "Alley": cultists in a narrow lane; slicks and sparks.
- Stage 2 "Courtyard": open space; surfing; barrels.
- Stage 3 "Lantern Night": lantern carriers.
- Stage 4 "Rain Docks": bucket men; rain slowly washes puddles (they shrink).
- Finale "The Ship": oil a path to 3 powder fuses on the ship deck under harpoon fire, then light the trail and run. The ship burns.
- Ending: stats: burned, slips, longest surf, time. Death = restart stage.

## Must feel
- Spray: a thick glossy arc with a pump sound; puddles spreading with a wet splat.
- Ignition: a WHOOMP with bass, fire racing along the connected oil, heat shimmer (camera slight wobble near fire).

## Pitfalls
- Cap puddles (merge drops into an existing puddle within 0.5m, grow its radius up to 1.5m) for performance; use instanced or pooled meshes.
- The player must be able to see fire-spread direction clearly so burning yourself is your own fault.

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
