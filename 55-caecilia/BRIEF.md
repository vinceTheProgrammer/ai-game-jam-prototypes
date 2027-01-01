# CAECILIA (2D, side view, underground) — seed "Caecilia orientalis" (a legless burrowing amphibian)
**Fun hypothesis:** underground you're safe and slow-witted in the dark; above ground you're a snapping missile. You swim through soil, and BREACHING (bursting out of the surface) is the single verb: the faster you're moving when you break the surface, the higher and further you fly. One verb: hunt (snatch bugs in the air), escape (from the mole below), cross (gaps, rivers, stones), strike (land on beetles).
**The moment we want:** a mole chases you through the dark soil. You curve upward at full speed, burst out in a shower of dirt, snap two dragonflies at the top of the arc, see a hawk's shadow, and dive head-first back into the soil before its talons close.

## Screen
- 960x540 letterboxed, scrolls horizontally (level ~5 screens wide). Top third: surface world (sky, grass line, stones). Bottom two-thirds: brown soil with roots, rocks (impassable) and pockets. The caecilia is a smooth segmented worm (12 segments following the head).

## Controls
- **Mouse: steer.** Underground, the head turns toward the cursor (turn rate 4 rad/s) and moves at 180 px/s; hold **LMB to burrow fast** (320 px/s, drains a stamina bar 2s, refills 1.5s).
- **Breach:** when the head crosses the surface line moving upward, you launch with the current velocity (x1.3) and become a ballistic projectile (gravity 900 px/s²); your body follows the head in an arc. You can't steer in the air (only a slight nudge, 60 px/s²).
- **Re-entry:** landing on soil dives you back in. Landing on stone or a road = stunned 1s on the surface (vulnerable).
- Tunnels you dig remain as darker trails for 6s: you move 1.5x faster in your own tunnels.

## Prey & threats (each uses the breach differently)
- **Flying bugs** (above ground, flutter in patterns): snatched by the head mid-air. Fill the hunger meter.
- **Beetles** (crawl on the surface, armored from the side): kill them by landing on them from a breach (head-first slam) or bursting up directly under them.
- **Mole** (underground, follows your scent trail at 200 px/s): can't follow you into the air; breaching breaks its trail for 2s.
- **Hawk** (sky): its shadow circles, then a dive marker on you when you're above ground for more than 0.8s; dive lands 0.6s later.
- **Roots/rocks**: obstacles underground; water (river): you must breach over it.

## Objective/stakes
- HUD: hunger meter ("Eat: 6/10") and an arrow to the burrow exit that unlocks when full; HP 3. Prey respawns if below the needed amount.

## Session
- Title: "CAECILIA — mouse to steer underground, hold to burrow fast, burst out to strike." Click/Space to start.
- Stage 1 "Garden Soil": bugs only; learn breaching.
- Stage 2 "Beetle Path": beetles on the surface; slam from above.
- Stage 3 "The Mole": a mole hunts you underground.
- Stage 4 "Riverbank": rivers to jump, a hawk above.
- Finale "Monsoon": the soil floods from the left (rising water line), chase to the high ground, eating on the way; a giant centipede on the surface must be slammed 3 times.
- Ending: stats: prey, highest breach, close calls, time. Death = restart stage.

## Must feel
- The breach: dirt explosion particles, a "pop" sound, a brief time-slow at the apex of the arc when prey is near (0.15s).
- Underground is muffled (lowpass ambience); above ground is bright and loud.

## Pitfalls
- Show the surface line clearly and draw a faint predicted arc while burrowing fast upward near the surface (readable precision).
- The mole must never corner you unfairly: it's slower than your fast burrow.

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
