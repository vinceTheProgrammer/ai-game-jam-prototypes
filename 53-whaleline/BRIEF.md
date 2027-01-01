# WHALELINE (2D, top-down sea) — seed "Whale oil"
**Fun hypothesis:** a harpoon line ties you to something far bigger than you. Once it's fast, IT drags YOU, and steering the drag is the game: swing your little boat like a wrecking ball into other monsters, ride it as a speed boost across the map, or cut loose to escape. One verb (harpoon + the line) is weapon, transport and escape.
**The moment we want:** you harpoon a fleeing serpent; it tows you at terrifying speed; you lean the rudder so the line whips your boat sideways through a pack of eels, scattering them; you cut the line an instant before the serpent dives under the reef and fling off, free.

## Screen
- 960x540 letterboxed; the sea scrolls (world 2400x1600, camera follows the boat). Deep blue with wave streaks; reefs are light patches with solid dark rocks in them.

## Controls
- **Mouse: steer.** The boat (a small pointed hull) turns toward the cursor (turn rate 3 rad/s) and rows forward slowly (max 130 px/s). It drifts (water friction 1.2/s).
- **LMB: throw harpoon** toward the cursor (speed 900 px/s, max length 360). Hitting a creature ties a line (a slightly sagging rope). A miss reels back in 0.5s.
- **While tied:** the line is a hard rope constraint (max length = hit distance, can only shorten). The creature pulls you; you can still steer, which swings you around it like a pendulum (tangential speed preserved). Hold **RMB** to reel in (shortens 160 px/s, speeds up the swing).
- **Space: cut the line.** The boat keeps its velocity (fling). Auto-cut if the creature dives (telegraphed by a 1s bubble ring).

## Damage model
- The boat is a battering ram: hitting a creature at speed > 260 px/s deals damage proportional to speed and knocks it back. Slow bumps damage YOU.
- Reeling a tired (low HP) creature all the way in (line < 40) = "LANDED" (kill, big score).
- Hitting rocks fast: boat damage 25. Hull HP 100 shown as planks on the HUD.

## Creatures (each uses the line differently)
- **Eels** (small, packs of 5): bite when they touch you slowly; one fast ram kills. Fodder for wrecking-ball swings.
- **Serpent** (long, fast, flees in big arcs): the tow-horse. Harpoon it to get dragged at 400+ px/s. Lands after 3 rams into its body or a long reel.
- **Crab-turtle** (armored, slow): immune to rams from the front; harpoon it and tow it into rocks, or ram its back.
- **Kraken arms** (finale): tentacles sweep (shadow warning 0.8s).

## Objective/stakes
- HUD line: current task and counter (e.g. "Land 2 serpents: 1/2"). A compass arrow points to the nearest target. Creatures that wander off-screen respawn near you after 10s.

## Session
- Title: "WHALELINE — mouse to steer, click to harpoon, RMB to reel, Space to cut." Click/Space to start.
- Stage 1 "Calm": eels only; harpoon one, feel the pull. Kill 8 eels by ramming.
- Stage 2 "The Run": land 2 serpents; being towed is the main event.
- Stage 3 "Reef": narrow channels; tow through them without hitting rocks; crab-turtles.
- Stage 4 "Storm": current arrows push everything; tow-lines are your only way upstream to the harbor light.
- Finale "Kraken": the head surfaces in a lagoon; harpoon its eye when it opens (2s), then ram it 4 times while dodging arms.
- Ending: stats: rams, lands, top speed, time. Death = restart stage.

## Must feel
- The tug when the line goes taut: a jerk, a creak sound, spray particles, rope color white → red with tension.
- Towed speed: wake trails, whoosh noise pitched by speed, slight camera zoom-out.

## Pitfalls
- The rope is a hard max-length constraint with velocity projection (no spring explosions).
- Creatures must not drag you into rocks unfairly: rocks read clearly and serpents prefer open water.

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
