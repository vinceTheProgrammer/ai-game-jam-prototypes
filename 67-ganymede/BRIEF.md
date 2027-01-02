# GANYMEDE (2D, top-down twin-stick) — genre: extraction shooter (drop in, loot, fight rival raiders, extract or lose it all) — seed "Isis (Ganymede crater)"
**Fun hypothesis:** extraction fans love the tension of a full backpack and a far-away exit. Twist from an airless ice-moon crater: everything is ONE resource, AIR. Your tank is your health, your ammo (a pneumatic rifle), your jetpack thrust, and your loot (air canisters are what you're there to haul). Every shot, every boost and every hit drains the same bar. Looting refills it but you only SCORE what you still carry at extraction. One resource, every decision.
**The moment we want:** tank at 140% (overfilled, glowing), two rival raiders between you and the extraction beacon. You know a firefight will spend your haul. You boost across the ice instead, skidding between them, and hit the beacon with 38% left. "EXTRACTED: 38".

## Screen
- 960x540 letterboxed, camera follows the player in a 2400x1600 crater map: pale icy ground, dark rock walls (polygons/rectangles as cover), ice patches (low friction), crater rim around the edge. Lit by a circle of visibility (radius 360, dark beyond; enemies outside are shown only when they shoot = muzzle flash).
- Loot crates (blue glowing boxes) scattered; 2–3 extraction beacons that open at random times (pulsing green with a countdown on the HUD arrow).

## Controls
- **WASD: move** (170 px/s, low-friction sliding feel: accel 700, friction 2.5/s; on ice 0.5/s).
- **Mouse aim, LMB: shoot** (pneumatic rifle, 6 shots/s, bullet 900 px/s, 8 dmg, costs 1 air per shot). **Hold RMB: charged shot** (1s, pierces, 40 dmg, 10 air).
- **Space: BOOST** (jet in WASD direction, +500 px/s impulse, 8 air, 0.4s cd). Boosting over a gap is allowed.
- **E (hold 1s at a crate): LOOT** (+20–40 air; "rare" crates +80 and glow purple).
- AIR: starts at 100, max 200 (above 100 = "overfilled": glow, and you're slower by up to 25%). Taking a hit = lose air (bullets 8, melee 15). Air 0 = you die (suffocate), lose the run's haul.

## Enemies
- **Rival raiders** (orange, AI): loot crates themselves, fight you when in sight (strafe, take cover behind rocks, 4 shots/s). Killing one drops ALL their carried air as a cloud of canisters (risk/reward: fights can pay).
- **Ice crawlers** (native creatures): burrow under the ice (ripple telegraph), burst out near you (0.6s tell), melee. Come in pairs.
- **Sentry turret** (guards rare crates): laser sight line 0.8s before shooting.
- Any raider idle 8s or stuck walks toward the player.

## Stakes / objective
- HUD: AIR bar (big, center bottom, shows 100 line and overfill), "HAUL TARGET 120 — carried: 86", extraction arrow + "beacon closes in 0:42", run timer.
- Each run (stage) needs a minimum haul at extraction (target). Extracting below target = "ESCAPED, NOT ENOUGH" → retry the run. Dying = retry the run. A fallback: if no beacon is open within 60s, one opens near you.

## Session
- Title: "GANYMEDE — WASD, mouse aim, CLICK shoot, SPACE boost, E loot. Air is your life, your ammo and your pay."
- Run 1 "First drop": crawlers only, target 60.
- Run 2: + one rival raider, target 90.
- Run 3: 3 rivals, turrets, target 120.
- Run 4 "Ice storm": visibility radius shrinks, lots of ice, target 150.
- Finale "The Warden": a heavy armored raider carrying 300 air guards the last beacon; beat him and extract with ≥150.
- Ending: total air extracted, raiders downed, runs retried.

## Must feel
- The air bar is the heartbeat: every shot takes a visible notch with a "pff" hiss; low air (<25) = breathing sound + red vignette.
- Boost: a white jet plume, skid marks on ice, satisfying thrust sound.

## Pitfalls
- Enemies must not be too accurate: raiders' bullets spread ±6°, and they stop to aim (telegraph by a faint aim line).
- Make the numbers fair on run 1: there must be lots of crates and few threats.
- Simple AI: raiders pick nearest crate → go loot → if they see the player within 380 px with line of sight, fight.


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
