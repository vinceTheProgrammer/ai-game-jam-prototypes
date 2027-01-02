# GUREZ (3D, third person) — genre: monster hunting (big beast, break parts, weak spots) — seed "Gurez" (a Himalayan valley cut off by snow and avalanches)
**Fun hypothesis:** monster-hunt fans love a huge beast you learn, wear down, and topple. Twist from an avalanche valley: your weapon is a HAMMER whose ground slam sends a shockwave up the slopes, loosening SNOW CORNICES on the ridges. Lure the beast under a cornice, slam, and bury it: buried = toppled, free hits on its weak parts. The same slam also damages the beast directly and knocks its charge off course. One verb (slam) = damage + trap + crowd-control.
**The moment we want:** the yak-dragon charges down the valley. You stand right under a heavy cornice, wait, dive aside at the last second, slam: the cornice breaks, a white wave rolls down and buries the beast up to its horns. You climb on its back and smash its glowing horn until it snaps off.

## Scene
- Three.js third-person (camera 8 behind, 4 up). A snowy valley: a long floor (80 x 30) between two steep slopes (simple tilted planes). Along the ridges sit 6–8 **cornices** (white overhanging boxes with a blue crack glow when loose). Pine trees (cones), rocks. Light snowfall particles. Fog.
- The beast "Brag" (yak-dragon): a big body (box 4x3x8), head with two horns (cones), legs (cylinders, simple stomp animation), tail. ~3x player height.

## Controls
- **WASD** move relative to camera (6 m/s), **mouse** camera (pointer lock, drag fallback).
- **LMB: swing** (light hit, 0.4s, 15 dmg on beast parts in reach 3 m).
- **Hold RMB, release: SLAM** (charge 0.3–1.2s). Damage 30–90 to parts in a 3.5 m radius, and a shockwave ring expanding up to 6–18 m (by charge) that **loosens any cornice it reaches**: a loose cornice falls 1.2s later (it cracks, shakes, then an avalanche slab slides down the slope onto the floor, covering a 10 m wide patch).
- **Space: dodge** (i-frames 0.3s, 5 m).
- Standing on a buried beast: you're "mounted", your swings do x2 on the part you're closest to.

## The beast (parts to break)
- Parts: **Horns** (glow orange; break = its charge gets weaker), **Forelegs** (break = it limps, slower), **Tail** (break = no tail sweep). Each part has its own HP; breaking one = big popup "HORN BROKEN!" and a dropped piece.
- Attacks (all telegraphed): **Charge** (paws ground 1s, runs a straight line at 14 m/s; slams into slopes = stunned 2s), **Stomp** (rears up 0.8s, circle shockwave r=5), **Tail sweep** (turns, 0.7s), **Roar** (pushes you back; every 30s also triggers a random cornice itself — natural avalanches can bury YOU: being buried = 30 dmg + mash to dig out).
- Buried by an avalanche: the beast is stuck for 5s (cornice size), sinks half into snow, all parts reachable, "TOPPLED!".
- Enraged below 40% HP: faster charges, red breath.

## Stakes / objective
- HUD: beast HP bar ("BRAG — the valley's curse"), parts diagram (3 icons, cracked when damaged, X when broken), your HP, cornices left. Hint line: "Lure it under a cornice, then SLAM."
- Cornices regrow slowly (40s) so there's never a softlock; if all are used, the ridges drop fresh snow.
- Faint 3 times = "carted": restart the hunt stage.

## Session
- Title: "GUREZ — WASD, mouse, CLICK swing, HOLD RIGHT to SLAM and bring the mountain down."
- Hunt 1 "Calf": a small beast, no roar; teach slams + first burial.
- Hunt 2 "Brag": full beast in the valley.
- Hunt 3 "Night storm": low visibility, cornices glow blue; Brag returns with a broken horn regrown stronger.
- Finale "The Pass": Brag and its mate; bury both with one big avalanche for "DOUBLE BURIAL".
- Ending: time, parts broken, burials, carts.

## Must feel
- The slam: big hit-stop (80ms), the shockwave ring visibly races over the snow and up the slopes, cornices crack with a deep rumble, then the avalanche slides down with a roaring noise and snow-dust particles.
- Breaking a part: a chunk flies off, the beast howls and staggers.

## Pitfalls
- Don't simulate real snow: an avalanche = a white slab mesh that slides down the slope plane in 1s and then sits as a mound (fade after 6s).
- The beast must never stick inside slopes; clamp its position to the valley floor.
- Telegraphs must be readable at a distance: big wind-up animations + a red ground marker for charge lines.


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
