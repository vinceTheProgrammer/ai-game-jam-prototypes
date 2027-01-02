# IMITANS (2D, top-down) — genre: MMO raid boss fight — seed "Serica imitans" (a mimic moth)
**Fun hypothesis:** MMO raid fans love reading boss telegraphs: the orange circle, the line, the cone, the "get out of the fire" panic. Twist from the mimic moth: you don't get out of the fire. You step INTO a telegraph and, at the last instant, press Space to MIMIC it: you absorb the attack and wear its shape, then you recast that exact shape from yourself with a click. Dodging becomes offense. One verb (mimic) = survive + attack + protect your raid party.
**The moment we want:** the boss drops five fire puddles and a frontal cone at once. You weave through the puddles, dive into the cone as it fills, MIMIC at 90%, and fire the cone back into the boss's face, interrupting its big cast. The AI raid party cheers (floating "!!").

## Screen
- 960x540 letterboxed. A round raid arena (radius 250) on a stone floor. Boss in the center (r=46), 4 AI party members (tank, 2 dps, healer: small colored circles with name tags "Tank" etc.) who auto-fight and also take damage from telegraphs they stand in (they dodge imperfectly: 60% of the time).
- Boss cast bar at the top (name of the ability + fill). Party frames on the left (5 HP bars incl. yours).

## Controls
- **WASD: move** (210 px/s, snappy, accel 2000).
- **Space: MIMIC.** Works only while you stand inside an active telegraph. The later you press in its fill (it fills 0→100% over its wind-up), the stronger: <50% = "weak" (shape at 60% size, 1x dmg), 50–85% = "good", 85–100% = "PERFECT" (shape at 120%, 2.5x dmg, slow-mo 0.25s). Miss (pressed outside any telegraph) = 0.6s lockout with a fizzle sound.
- **LMB: RELEASE** the held shape, aimed at the mouse: a cone fires as a cone from you toward the cursor, a line as a line, a circle lands as a circle at the cursor (max range 260), a donut centered on you. You can hold ONE shape at a time (shown as an icon around your cursor + a preview outline).
- **Shift: dash** (120px, 1.2s cooldown) as the fallback dodge.
- Mimicking also heals you 10 HP (the moth eats the light).

## Boss abilities (telegraph = colored translucent shape filling up)
- **Cone** (orange, 60°, range 300, 1.4s wind-up): big damage.
- **Line** (red beam, width 50, 1.0s): from the boss toward a random party member.
- **Puddles** (3–6 circles r=45 at players' positions, 1.2s).
- **Donut** (purple, safe in the middle r=70, 1.8s).
- **Big cast "Cataclysm"** (cast bar 4s, whole-arena wipe unless interrupted): interrupted only by hitting the boss with a mimicked shape at ≥"good" strength. Party members can't interrupt, only you: this is the stakes moment. HUD: "INTERRUPT IT!".
- Recasting a shape ON the party = harmful. Recasting a puddle on adds / the boss = damage.

## Stakes / objective
- HUD: boss HP bar at top; "Wipe if Cataclysm finishes"; party alive count. If 3 party members die or you die = wipe → restart the phase in under 1s.
- Party auto-DPS the boss slowly (about 35% of the needed damage); your mimics provide the rest.

## Session
- Title: "IMITANS — WASD move, SPACE inside a telegraph to steal it, CLICK to throw it back."
- Phase 1 "Pull": cones and lines only, slow. HUD hint: "Stand in the orange. Press SPACE late."
- Phase 2: + puddles and adds (small beetles, 3 hp, chase the healer) → teach throwing circles on adds.
- Phase 3: + donut; first Cataclysm.
- Phase 4 "Enrage": abilities overlap 2 at a time; Cataclysm every 20s.
- Finale: boss splits into 2 moth-twins that cast mirrored telegraphs; mimic one twin's cone into the other.
- Ending: stats: perfect mimics, interrupts, party deaths, time. Best time in localStorage.

## Must feel
- The PERFECT mimic: the telegraph collapses into your character with a suck-in particle swirl and a rising chime; the held shape pulses around you.
- Release: the shape flashes at full opacity for 0.15s where it lands, damage numbers fly off the boss.

## Pitfalls
- The fill % must be easy to read: a bright rim that tightens as it fills, and the ability's outline visible from the start.
- Don't overlap more than 2 telegraphs before phase 4. Damage from telegraphs must be survivable twice (30 of 100 HP) except Cataclysm.
- Adds must never get stuck; they always path straight toward their target.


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
