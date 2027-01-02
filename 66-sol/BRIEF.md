# SÖL (2D, top-down) — genre: survival (gather, build, survive the night) — seed "Üüs Söl'ring Lön'" (anthem of Sylt, a North Sea island being eaten by storm tides)
**Fun hypothesis:** survival fans love scraping resources out of the world and building something that holds against the night. Twist from an eroding island: the ONLY tool is a shovel, and land itself is the resource. Digging sand gives you material AND may uncover amber (treasure, upgrades), but every hole you dig lowers the island where the sea can flood in. Dumping sand raises dikes. Storm tides come in real time in waves. One verb (shovel: dig/dump) = gather + build + defend + treasure hunt.
**The moment we want:** the storm surge is coming. You realize the amber vein you mined opened a channel straight to your hut. You sprint, dig sand from behind the dike (making a new pit), dump it into the channel in three fast scoops, and the wave crashes, sprays over, and stops an inch from your door.

## Screen
- 960x540 letterboxed. A height-field island on a grid of 96x54 cells (10 px). Height 0–9 drawn as color: deep water blue → shallow → wet sand → dry sand → dune grass. Sea level rises and falls with the TIDE. Your hut (3x3 cells) sits in the middle on height 4.
- Water simulation: cells with height below the current water level AND connected to the sea (flood fill from the edge every 0.2s) are water. That's it: no fluid sim. Water fills in animated over 0.3s per step.

## Controls
- **WASD: move** (140 px/s, slower in water).
- **LMB (hold, at cursor within 80 px): DIG**: lowers the cell under the cursor by 1 every 0.12s, +1 sand in your bucket (max 30 sand, shown as a bar).
- **RMB (hold): DUMP**: raises the cell by 1 every 0.12s, -1 sand. Max height 9.
- Digging a cell that hides **amber** (hidden in 8% of cells at height ≥3; faint glint every few seconds when within 100 px) = pops out a glowing amber piece (score + upgrade charge).
- **Space: spend amber** at the hut (when within 40 px): upgrades cycle: bigger bucket, faster shovel, wider shovel (3x3 brush), "Groyne" (a wooden post cell that never erodes).

## The sea (the threat)
- Tide level oscillates (period 40s) between 1 and 3.
- **Storm surges**: a warning siren + arrows show a direction 6s ahead; then a wave front (water level +2 to +4 for 5s) sweeps from that side. Waves ERODE: any sand cell adjacent to water loses 1 height with 25% chance per surge second.
- Lose: water reaches the hut cells (hut floods) = night fails → restart the night.
- Crabs (hostile, appear on the beach at night): walk to the hut and dig it down (they lower cells!). Hit them with the shovel (LMB on them) to flip them.

## Stakes / objective
- HUD: "NIGHT 2/5 — survive 3 surges: 1/3", amber count, bucket bar, tide gauge, the next surge direction arrow + countdown.
- Each night = ~90s with 3–4 surges. Between surges the player has 15–20s to dig/dump.

## Session
- Title: "SÖL — WASD move, HOLD LEFT to dig, HOLD RIGHT to dump. Keep the sea out of your hut."
- Night 1 "Calm": one direction, small surge, lots of high dunes.
- Night 2: two directions; amber deposits near the coast (greed).
- Night 3: crabs.
- Night 4 "Spring tide": the base tide is higher; island is smaller.
- Finale "Storm of the Century": surges from all sides, +4, and then dawn. Survive = ending: the island smaller but the hut stands.
- Ending: amber found, sand moved, surges held, time.

## Must feel
- Shoveling: each scoop makes a crunchy sand sound, tiny sand particles fly from dig spot to you and from you to dump spot. Terrain heights should be readable (contour outline between height levels + shading).
- The surge: water advances visibly with white foam at its edge, spraying at dikes it hits.

## Pitfalls
- This must never feel like a chore: surges come fast (every 20–25s), and digging is instant and satisfying. No menus.
- Make the hut start safe on night 1 (surrounded by height 5+ dunes) so new players succeed first.
- Don't let the flood fill be slow: 96x54 BFS every 0.2s is fine.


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
