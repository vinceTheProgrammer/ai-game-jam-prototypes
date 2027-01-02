# BABBLER (2D, top-down) — genre: co-op horde shooter with call-in strikes (bugs swarm, you call down orbital help by code input) — seed "Collared babbler" (a noisy flocking bird)
**Fun hypothesis:** horde-shooter fans love the panic of punching a call-in code while bugs close in, then the huge payoff of an airstrike. Twist from a babbler (a bird that lives in noisy chattering flocks): your call-ins are BIRDCALLS. You whistle a short 3–5 note melody on the arrow keys (each arrow = a pitch you hear), and a flock of war-birds answers: dive bombs, a carrying lift, a shield swarm. But the whistle is LOUD: every note you play draws nearby bugs toward you. So every call-in is a risk, and a wrong note summons the wrong flock.
**The moment we want:** a wall of bugs breaks through. You keep shooting while backing up, then whistle UP-UP-DOWN-LEFT in panic; the melody lands, a screaming flock dive-bombs in a line right through the swarm: feathers and bug goo everywhere.

## Screen
- 960x540 letterboxed, camera follows in a 2200x1600 alien heath (purple grass, rocks, nests). Player = soldier circle with a beak helmet. Bugs = dark green shapes with legs. An objective marker (e.g. "raise the beacon") and the extraction.
- A **call panel** bottom-left: the 4 known calls, each with its arrow sequence and a tiny musical staff showing the pitches.

## Controls
- **WASD: move** (175 px/s). **Mouse aim, LMB: rifle** (auto, 8/s, 4 dmg, ammo 40, R reload 1.5s).
- **Hold Shift: WHISTLE mode** (you can still move, you can't shoot). **Arrow keys** play notes: Up = high, Down = low, Left/Right = mid tones (distinct pitches, same synth as a birdcall). When a played sequence matches a call, release Shift (or it auto-completes) → a marker appears at the mouse cursor and the flock arrives 1.5s later.
- Wrong note = "SQUAWK" (a harsh sound), the sequence resets.
- Each note played emits a NOISE ring (radius 260) that pulls bugs toward you.

## Calls (the flocks)
- **Dive line** (↑↑↓←): 12 birds dive-bomb in a line from you to the marker: 30 dmg each along the line.
- **Rook storm** (↓↓→→↑): a circular bombing at the marker r=110, 60 dmg, 3s delay (warning circle). Friendly fire!
- **Shield murmuration** (←→←→): a swirl of birds around you for 6s blocks bugs and bullets.
- **Lift** (↑→↑→↑): a big bird carries you to the marker (max 500 px): the escape.
- Each call has a cooldown (8–25s, shown on the panel).

## Enemies (each needs a different call)
- **Scurriers** (small, fast, swarm): rifle or dive line.
- **Chargers** (armored front, 80 hp): side shots or rook storm.
- **Spitters** (ranged acid, stand back): shield murmuration blocks their acid.
- **Burrowers** (emerge around you in a ring: dirt telegraph 1s): lift out.
- **Hive tyrant** (boss) at the finale.
- Bug nests (objectives) keep spawning until destroyed by a rook storm (only storms can crack nests: the reason to learn it).

## Stakes / objective
- HUD: HP (100), ammo, objective line ("Destroy nests 1/3", "Hold the beacon 0:40"), call cooldowns, a noise meter.
- Death = restart the mission from the start of its current objective.

## Session
- Title: "BABBLER — WASD, mouse, CLICK shoot. Hold SHIFT and whistle on the ARROWS to call in the flock."
- Mission 1 "First calls": learn the dive line (the panel blinks it); scurriers.
- Mission 2 "Nests": destroy 3 nests with rook storms.
- Mission 3 "Spit": spitters + shield.
- Mission 4 "Hold the beacon": 60s defense against waves incl. burrowers (lift out of rings).
- Finale "Tyrant": the hive tyrant (800 hp) that shrieks every 10s: its shriek "jams" your next note (the note you play comes out random). Then extract on the lift.
- Ending: calls made, squawks, bugs killed, time.

## Must feel
- The whistle: pleasant, bird-like sine glides per note (short pitch bend), the melody should be recognizable; success chord + bird screams as the flock arrives from off-screen with a swoosh.
- Dive hits: feather particles + bug splat + shake.

## Pitfalls
- Arrow keys must not scroll the page (preventDefault).
- Bugs must not be overwhelming early: mission 1 spawns ~20 scurriers total.
- Show the live input above the player (the arrows you've typed so far, green if still matching some call).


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
