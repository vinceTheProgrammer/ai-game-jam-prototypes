# NEAR MONEY (2D, isometric-ish top-down) — genre: ARPG loot horde (dungeon slaughter, loot fountains) — seed "Near money"
**Fun hypothesis:** ARPG fans live for mowing down packs and watching loot explode out of elites. Twist from "near money" (assets that are almost cash): your gold IS your gear. Every coin you pick up joins a swarm orbiting you: the swarm is your armor (enemy hits knock coins off instead of HP) AND your weapon (click to FLING a handful of coins as a shotgun blast). Flung coins scatter on the floor and must be vacuumed back. Greed = power; spending = risk.
**The moment we want:** an elite pack corners you with 300 coins orbiting in a thick golden ring. You fling everything in one massive burst (the "JACKPOT"), the pack explodes into a loot fountain, and you dash through the shower, vacuuming coins back into a ring twice as big.

## Screen
- 960x540 letterboxed, top-down dungeon rooms (dark stone, a few pillars). Camera follows the player in a larger room (1600x1000). Simple shapes: player = hooded circle, coins = small gold dots orbiting in rings.

## Controls
- **WASD: move** (200 px/s). Movement slows with wealth: -1% per 10 coins, minimum 60%.
- **Mouse aim. LMB tap: FLING** 10% of your coins (min 5) as a cone (spread 25°) toward the cursor; each coin does 1 damage, speed 700 px/s, pierces 1 enemy. **Hold LMB 0.6s then release: JACKPOT** — fling 60% in a 360° or cone (aim) burst with 2x damage, screen shake, gold rain.
- **Coins on the floor** are auto-vacuumed within 90 px (pulled at 500 px/s), or within 220 px while holding RMB (**Magnet**, slows you to 50%).
- **Space: dash** (140 px, i-frames 0.2s, 1s cd).

## Defense rule (the twist's cost)
- Being hit knocks 15% of orbiting coins off (they scatter, recoverable) instead of HP. Only when you have < 10 coins do hits take HP (3 hearts). So broke = fragile, rich = tanky but slow.

## Enemies (each needs a different use of flinging)
- **Rats** (swarm, 2 hp): die to taps; drop 1–2 coins.
- **Shield Brutes** (12 hp, frontal shield blocks coins): flank them or bounce coins off walls (coins ricochet once).
- **Thieves** (fast, 4 hp): don't attack; they steal floor coins and run away; kill them to get the stolen coins back (they drop them all + bonus).
- **Elites** (gold-outlined, 40 hp, with a modifier: "Fast", "Splitting" or "Magnetic" — magnetic elites pull your orbiting coins toward them!). Die in a LOOT FOUNTAIN: 50–80 coins + one item.
- **Items** (rare drops, beam of light colored by rarity): auto-equip, one slot each of 3: "Ring" (+coin pierce), "Boots" (less wealth slowdown), "Idol" (flung coins return by themselves). Show name popup in rarity color. Max 3 items, new one replaces.

## Stakes / objective
- HUD: coin count (big gold number), hearts, "ROOM 2/5: slay 40 / 40", item icons. Death = restart room, keep items, coins reset to the amount at room start.
- Leftover monsters: after 30s without a kill, remaining enemies charge the player.

## Session
- Title: "NEAR MONEY — WASD move, CLICK to fling gold, HOLD for JACKPOT. Your gold is your armor."
- Room 1 "Cellar": rats, first coins, teach fling + vacuum.
- Room 2 "Vault": + shield brutes, pillars for ricochets.
- Room 3 "Counting House": + thieves; gold on the floor attracts them.
- Room 4 "Mint": elites with modifiers every 20s.
- Finale "The Taxman" (boss, 300 hp): every 8s casts "AUDIT": pulls 30% of your orbit into a vortex on him (he gets stronger with it), you must jackpot to break the vortex. Kill him = giant fountain, ending.
- Ending: peak coins, gold flung, items found, time.

## Must feel
- The orbit: coins circle in 2–3 rings at different speeds with a soft jingle when you move; a big hoard should LOOK enormous (up to 400 coins drawn as dots).
- Loot fountain: coins arc up and fall with bounce, clink sounds pitched randomly.

## Pitfalls
- Cap active coin entities at ~600 (merge into "stacks" of 5 past that).
- Fling must never leave you at 0 coins by accident: taps need ≥ 5 coins.
- Vacuum should feel generous; don't let coins get lost inside walls (clamp to room).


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
