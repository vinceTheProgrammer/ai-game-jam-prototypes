# BURNSLAND (2D, top-down) — genre: survivors-like horde roguelite (auto-attacks, level-ups, screens full of enemies) — seed "Burnsland Cemetery"
**Fun hypothesis:** survivors-like fans love becoming a lawnmower of death as the horde swells. Twist from a cemetery: every enemy you kill leaves a GRAVESTONE where it fell. Gravestones are solid walls for enemies (and you). Your killing pattern literally builds the arena: funnels, corridors and safe pockets. And your main active verb, the SPADE SWING (click), smashes gravestones into bursts of XP + shrapnel that hurts the horde. Build walls with kills, spend walls for power.
**The moment we want:** you've circled the map leaving a spiral of graves, the horde piles up in the single gap. You stand at the gap and smash the whole row of graves: a chain of stone shrapnel rips through 80 zombies, XP gems rain, triple level-up.

## Screen
- 960x540 letterboxed, camera follows the player in a 2000x2000 cemetery: dark grass, a few iron fences and trees, fog at the edges. Enemies = simple colored shapes with eyes. Gravestones = grey rounded rectangles (20x24) with a cross/slab shape.

## Controls
- **WASD: move** (190 px/s). Your basic weapons fire automatically (survivors-like).
- **LMB: SPADE SWING** toward the mouse: arc 140°, reach 70 px, 0.5s cd. Hits enemies for 6. Any gravestone in the arc SHATTERS: 8 stone shards fly outward from it (speed 500, 4 dmg each, pierce 2) + 3 XP. Shattering a grave next to another grave chains after 0.08s if the swing was charged: **hold LMB 0.7s = HEAVY SWING**: shatter chains through touching graves (distance < 30 px).
- Gravestones block enemies and the player. Max 250 graves; the oldest ones crumble (fade) first.

## Auto weapons and level-ups
- Start weapon: "Lantern bolts" (auto-aims nearest, 1.2/s, 5 dmg).
- XP gems from kills (kills drop a gem AND a grave) and from shattered graves. Level-up = game pauses 0 ms: no menus! Instead 3 upgrade orbs spawn around you; walking into one picks it (the others vanish in 6s). Upgrades (name floats above each orb): +bolts, piercing, "Pall bearer" (orbiting coffins), "Bell toll" (periodic shockwave), "Mason" (shards +50%), "Gravedigger" (spade reach +30%), "Haunt" (graves you smash spawn a friendly ghost that fights for 5s), speed, HP.

## Enemies (each needs a different answer)
- **Shamblers** (slow, common, 8 hp): the horde.
- **Runners** (fast, 4 hp): rush in lines.
- **Diggers** (move UNDER the ground, pop up behind graves; immune until they surface): graves don't block them.
- **Stone eaters** (big, 60 hp): eat gravestones (grow stronger) — kill them or smash graves first.
- **Mourners** (ranged, toss skulls over graves).
- Bosses at the end of each stage.

## Stakes / objective
- HUD: HP bar, XP bar + level, "NIGHT 2 — survive 2:00 (1:12)" timer bar, kill count, grave count. Death = restart the night with level/upgrades from the night's start.

## Session
- Title: "BURNSLAND — WASD move, weapons fire on their own. CLICK to smash the graves your kills leave."
- Night 1 (2:00): shamblers + runners; boss "The Sexton" (slow, summons graves around you — smash out).
- Night 2 (2:30): + mourners, + diggers; boss "Digger King".
- Night 3 (2:30): + stone eaters; fences shrink the map.
- Finale "The Last Burial" (3:00): everything, then "The Undertaker" boss (600 hp) who raises all your graves into shamblers every 20s (smash graves before it!).
- Ending: kills, graves smashed, biggest chain, level, time.

## Must feel
- The heavy swing chain: graves burst one after another like dominos with rising pitch crunches and shard sprays. Hit-stop 50ms on the first.
- The horde density: at least 150–300 enemies on screen in later nights (simple circle rendering, spatial grid for separation and collision).

## Pitfalls
- Performance: use a uniform spatial hash for enemies, graves and shards; cap enemies at 350.
- Graves must never trap the player in: if the player is enclosed (no movement for 1.5s while pressing keys), graves around them auto-crack on the next swing regardless; also the spade always works.
- Upgrades: no pause menu; orbs only.


---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat. Recent picks (Zid, Meter, Route 93, Bell, Frequency) each took ONE familiar physical feel and bent it with a twist the player feels in their hands or eyes.

**Round 7 lessons (the player's verdicts):** the best one (Tinea) had ONE verb that solved many situations (fold = dodge + drop + escape), so hard moments felt mastered and deaths felt fair. Others failed on: a concept that sounded great but whose moment-to-moment loop wasn't fun; an unclear objective/motivation (always show the goal and what's at stake on screen); a SOFTLOCK (an enemy out of reach of the core verb); a power fantasy that got shallow (give enemy types that each demand a different use of the verb).
- **No softlocks:** every enemy and objective must be reachable/beatable with the core verb from anywhere it can be. Enemies that get stuck or stranded walk back toward the player or are removed after 8s. If the stage hasn't progressed for 30s, help arrives (e.g. the last enemies come to you).
- **Objective always on screen:** a short HUD line saying what to do now and a progress bar/counter.

**Round 9 framing (genre + twist):** each prototype starts from a genre that Asmongold's community loves (MMO raids, ARPG loot hordes, soulslikes, Monster Hunter-style hunts, survival, extraction shooters, survivors-likes, arena PvP, co-op horde shooters). Deliver the genre's core FANTASY within 10 seconds (a raid boss with telegraphs feels like a raid; loot feels like loot). The seeded twist must change how the core verb FEELS in the hands, not just add a system on top. Never clone a specific game's names, characters, classes or look.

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
- Single `index.html`, HARD LIMIT 700 lines (aim for 550). Cut content before exceeding it.
- The rAF loop is scheduled first, dt is clamped to 0.05, and every frame runs inside try/catch.
- 2D: vanilla JS + canvas, with the canvas scaled to fit the window (letterboxed).
- 3D: `<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script>` + `<script type="module">`, primitives only.
- First person: the start click both starts play AND calls requestPointerLock (wrap it, ignore failure). Once the lock has been acquired, releasing it pauses with a "click to resume" overlay. Mouse look uses movementX/Y while locked.

**Self-check before you finish:** re-read the "Must feel" list and "Pitfalls" above and confirm that each item is actually implemented (grep your own code). Fix any gaps, then syntax-check.
