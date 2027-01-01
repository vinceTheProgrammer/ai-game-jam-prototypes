# PIT (2D, top-down) — seed "2014 in rock music"
**Fun hypothesis:** a mosh pit moves to the music. On every beat the whole crowd SURGES, and a dash timed on the beat rides that surge: you slam through bodies like a cannonball. Off-beat, you just stumble into people. One verb (dash on the beat) is movement, attack and dodge; the song's rhythm changes per stage, so the same verb keeps feeling new. The music is generated, so the player's dashes punctuate it (a crash cymbal on every perfect dash).
**The moment we want:** the chorus drops; you chain four on-beat dashes through the circle pit, bouncing off a bouncer, knocking three rival moshers into the barrier, and land the last one on stage for a stage dive.

## Screen
- 960x540 letterboxed. Top-down concert floor: a stage at the top (with band silhouettes and lights pulsing on the beat), a barrier, the floor with ~60 crowd dots (circles with little heads). The floor border pulses on each beat. A beat ring around the player shrinks to meet the player on each beat (timing indicator).

## Music (WebAudio, synthesized)
- A simple rock loop per stage: kick on 1 and 3, snare on 2 and 4, a distorted power-chord bass (sawtooth through waveshaper) following a 4-bar progression, hi-hats. BPM: 110, 124, 140, 100 (half-time breakdown), 150.
- Beat timing uses the audio clock (AC.currentTime), never frame counting.

## Controls
- **Mouse: aim** (a direction arrow from the player). The player drifts with the crowd and walks toward the cursor at 90 px/s.
- **Click / Space: DASH** toward the cursor. On beat (±90ms) = POWER DASH: 260px in 0.25s, knocks everyone in the path flying (crowd dots scatter, rivals fall), crash cymbal. ±90–160ms = GOOD (160px, a shove). Off-beat = STUMBLE (40px, 0.4s recovery, no knockback).
- Consecutive power dashes build a combo multiplier (x2, x3, x4 = "MOSH LORD", screen flash). Missing resets.

## The crowd
- Crowd dots mill about and surge outward from the center on each beat (a shockwave), and inward between beats. They're soft obstacles: they push you a little; power dashes scatter them.
- **Rival moshers** (red, bigger): dash at you on beats too (they telegraph with a red arrow one beat ahead). Knock them into the barrier or out of the pit edge to eliminate them. Their dash hitting you = knockdown 1s + lose combo.
- **Bouncers** (black, huge): patrol; touching them = thrown out of the pit (lose 1 of 3 lives), but a POWER DASH into a rival knocks the rival into a bouncer (instant eliminate).
- **Circle pit** (stage 3): the crowd runs in a big rotating ring; dashing with the flow = +50% distance, against it = stumble.

## Objective/stakes
- HUD: "Knock out rivals 3/6", combo, lives. A "hype" bar fills with power dashes; full hype = the finale stage dive opens (the stage glows).

## Session
- Title: "PIT — click on the beat to dash through the crowd." Click/Space to start (starts the music).
- Song 1 "Opener" (110 BPM): 4 rivals; learn the beat ring.
- Song 2 "Single" (124): bouncers appear.
- Song 3 "Circle Pit" (140): the rotating ring.
- Song 4 "Breakdown" (100, half-time, heavy): rivals are bigger (2 hits).
- Finale "Encore" (150): the rival crew's leader (needs 3 barrier slams) + fill the hype bar, then dash onto the stage for the stage dive (crowd catches you, ending).
- Ending: stats: perfect dashes, best combo, rivals out, accuracy %. Fail = restart song.

## Must feel
- The beat is in everything: stage lights, floor border, crowd surge, the player ring.
- Power dash: hit-stop 50ms, bodies fly, cymbal crash, screen shake on beat.

## Pitfalls
- Timing windows must be generous (±90ms) and audio-clock based; add a short count-in (4 clicks) at the start of each song.
- Show the beat ring clearly; don't make the player read numbers.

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
