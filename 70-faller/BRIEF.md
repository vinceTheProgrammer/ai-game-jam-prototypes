# FALLER (2D, top-down) — genre: arena PvP duels (1v1 / 2v2: line-of-sight pillars, interrupts, kiting) — seed "Faller" (a maker of model railway scenery)
**Fun hypothesis:** arena PvP fans love the mind game of breaking line of sight behind pillars and baiting casts. Twist from a model railway: the arena is a tabletop MODEL RAILWAY, and a toy train loops constantly through it. The train is the moving pillar: it blocks line of sight and projectiles, and it RUNS OVER anything on the tracks. You control the track SWITCHES: click a switch to flip the train onto another loop. Flip it to shield yourself, or flip it into the enemy. Also the enemy can flip switches.
**The moment we want:** the enemy mage is casting a big bolt at you. You dive behind the train for cover, flip the switch in front of the train while it passes: the train veers onto the inner loop, the mage who was standing on that loop gets flattened. "DERAILED HIM!".

## Screen
- 960x540 letterboxed, a green model-railway board (felt), with a looped track network: an outer oval, an inner figure-8, and 4 **switches** (junctions, drawn as a small lever with an arrow showing the current route). A train (locomotive + 4 cars, about 180 px long, follows the track path at 160 px/s, speeding up over the match) loops continuously. Some scenery: tiny houses and trees (block LoS, small).
- Players = wizards (circles with a hat). You = blue, enemies = red/orange.

## Controls
- **WASD: move** (180 px/s). Crossing tracks is fine, but the train hits = 60 dmg + big knockback ("RUN OVER").
- **LMB: bolt** (cast 0.6s while standing still-ish; moving cancels it; 20 dmg, 700 px/s, blocked by train/houses). **RMB: quick shot** (instant, 6 dmg, 0.35s cd). **Space: blink** (120 px, 6s cd). **E: interrupt** (short-range shock, 100 px: interrupts the enemy's cast and silences 1.5s; 8s cd).
- **Click on a SWITCH (within 200 px of you): flip it** (0.4s cooldown per switch; the lever animates; the route arrow changes). Switches affect the train when its front reaches them.
- The HUD shows the train's upcoming route as a faint dotted line for the next 2 switches, so you can plan.

## Enemies (AI duelists)
- **Duelist** (red): kites, casts bolts when it has LoS, hides behind the train when hurt, uses interrupts on your bolt cast.
- **Switcher** (orange): weaker caster but flips switches to run the train into you (the switch flashes orange 0.6s before it flips: your warning).
- **Brute** (purple): charges at you, high HP; lure it onto the tracks.
- AI always stays on the board; if it idles behind cover 8s, it repositions toward you.

## Stakes / objective
- HUD: both sides' HP bars + cast bars (like a PvP arena), "ROUND 2/5 — best of 3: 1-0", train speed indicator. Each round is won by killing the enemy side; run-overs count as kills.
- Dampening: after 60s in a round, the train speeds +25% every 15s (pressure, no stalemates).

## Session
- Title: "FALLER — WASD move, CLICK to cast, E to interrupt. Click switches to steer the train through your enemies."
- Round 1 "Oval": 1v1 vs a Duelist, one switch.
- Round 2 "Figure-8": 1v1 Switcher, 2 switches.
- Round 3 "Junction": 1v2 Duelist + Brute, 4 switches (best of 3).
- Round 4 "Night shift": the board is dark, the train has a headlight cone (light = danger).
- Finale "Station master": 1v2 vs Duelist + Switcher, the train has 2 locomotives (both directions).
- Ending: wins, run-overs dealt, interrupts, time.

## Must feel
- The train: chunky, with a chuff sound rising in pitch with speed, a whistle when it passes a switch you flipped, sparks on curves. Run-overs: hit-stop 80ms, the victim tumbles like a toy.
- The cast bar mind game: enemy cast bars visible above heads; interrupt timing gives "KICKED!" popup.

## Pitfalls
- The track is a set of polyline/arc segments; keep it simple: precompute each route as a polyline path per switch state, and move the train along the arc length. Cars follow the same path history.
- Don't let the AI be too fast with switches: a 2.5s minimum between AI flips.
- Make the train clearly deadly but fair: tracks glow red a moment before the train arrives within 0.6s.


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
