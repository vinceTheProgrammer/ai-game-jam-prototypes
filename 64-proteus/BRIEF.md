# PROTEUS (3D, third person) — genre: soulslike boss duel — seed "Amoeba proteus" (pseudopods, engulfing)
**Fun hypothesis:** soulslike fans love a boss that punishes greed and rewards learning: stamina, dodge rolls, big wind-ups. Twist from the amoeba: the boss attacks by extending PSEUDOPODS (long jelly arms). A slash that lands on an extending pseudopod SEVERS it: that's the parry (it cancels the attack) and the damage. Severed lumps crawl back to rejoin the boss (healing it) unless you stomp them. One verb (slash) = defend + damage + deny healing.
**The moment we want:** three pseudopods stretch toward you from different angles. You roll past the first, sever the second mid-lunge, sever the third on the backswing, then sprint down the floor stomping the wriggling lumps before they reach the boss. The boss shudders, shrinks, reveals its nucleus: you dive in for a critical.

## Scene
- Three.js, third-person camera behind the player (distance 7, height 3.5, lerp). A circular pale-green arena (radius 22) that looks like a petri dish: glossy floor, slight rim wall. Fog. Boss = large translucent green sphere (radius 3.5, MeshPhysical-like with opacity 0.6) with a dark nucleus sphere inside; it wobbles (scale noise).
- Player = capsule-ish knight (cylinder + sphere head + a blade box). Use primitives only.

## Controls
- **WASD** move relative to camera (6 m/s), **mouse** rotates camera (pointer lock; drag-to-rotate fallback).
- **LMB: slash** (0.35s, arc 120° in front, reach 3.2 m, costs 20 stamina). **Space: dodge roll** (5 m, i-frames 0.35s, 25 stamina). **Shift: sprint** (9 m/s, drains). **F: stomp** (hits lumps at your feet, 10 stamina).
- Stamina 100, regen 30/s after 0.6s without use. HP 100. **E: drink flask** (3 per attempt, +40 HP, 1.2s animation, vulnerable).

## Pseudopods (the core)
- A pseudopod is a chain of 6 spheres that extends from the boss surface toward a target point over a wind-up: 0.6–1.0s "bulge" on the boss (bright spot = telegraph) → extends at 18 m/s → slams/sweeps → retracts over 1s.
- Slash hitting any pseudopod segment while it's extending or retracting: SEVER (hit-stop 80ms, splat particles, wet "thwuk"); the outer part drops as a LUMP (small blob) that crawls to the boss at 2.5 m/s. Reaching the boss = +6% HP to the boss. Stomp or slash a lump = it bursts.
- Severing during the last 0.2s before impact = "CLEAN CUT": boss stagger 0.5s.
- Boss HP 1000. Slashing the body = 12 dmg. Severing = 30. When the boss loses 20% of its mass it "SHEDS": shrinks and the nucleus is exposed for 3s = critical window (slash nucleus = 80).

## Boss attacks (phases escalate)
- **Lash**: one pseudopod straight at you (dodge sideways or sever).
- **Sweep**: a long pseudopod sweeps horizontally 180° (roll through or sever as it passes).
- **Engulf**: boss rolls toward you (2s tell: it flattens); if it catches you, you're inside: mash LMB to burst out (damage over time). 
- **Spawn**: lumps that aren't reabsorbed become tiny amoebas that chase you (1 hit kills).
- Phase 2 (below 60%): 2 simultaneous pseudopods. Phase 3 (below 30%): it splits into two half-size bosses; each must be killed.

## Stakes / objective
- HUD: boss bar with a name "PROTEUS, THE UNBOUND", player HP/stamina bars, flask count. HUD hint lines per phase ("Sever the arms as they reach for you", "Stomp the lumps before they return").
- Death = "YOU DISSOLVED" overlay 0.8s → retry from the current phase start with boss HP at the phase threshold.

## Session
- Title: "PROTEUS — WASD, mouse, CLICK slash, SPACE roll. Cut the arms as they reach."
- Stage 1 "Tutorial drop": a small amoeba (HP 150) with only Lash.
- Stage 2 "The dish": full boss phase 1.
- Stage 3: phase 2. Stage 4: phase 3 split. Finale: the two halves merge one last time into a giant with fast lashes, 250 HP.
- Ending: time, clean cuts, lumps stomped, deaths. Best time in localStorage.

## Must feel
- Severing: jelly segments fly apart with a satisfying wet sound, the stump snaps back. Lumps squirm (scale wobble) and leave a faint trail.
- Roll: snappy, with i-frames shown by a brief transparency.

## Pitfalls
- The bulge telegraph must be big and bright (emissive yellow-green spot on the boss surface facing you).
- Pseudopod hit detection: segment spheres vs slash arc — make the arc generous.
- Camera must not clip inside the boss: push the camera forward if the boss blocks it, or make the boss transparent when near.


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
