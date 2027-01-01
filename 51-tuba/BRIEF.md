# TUBA (3D, first person) — seed "Don Butterfield" (a tuba player; use the instrument, not the person)
**Fun hypothesis:** your weapon is a tuba that fires sound. Hold to inhale, release to blast a cone shockwave that throws enemies back. Sound bounces: a blast that hits a wall echoes back a moment later and hits enemies from BEHIND. Fight a cursed clockwork carnival by blasting marchers into canals, spikes, and each other.
**The moment we want:** a column of clockwork marchers stomps toward you in step. You hold a full breath, the pitch rising, then BWAAAMP: the front row flies into the second like dominoes, the wave hits the wall behind them, and the echo knocks the stragglers into the canal.

## World
- A night carnival plaza (50x50m) with cobbles, string lights, a canal along one side (deep water: anything knocked in is gone), spike pits from broken rides, a slowly spinning carousel (flings things off), brick walls and booths (surfaces that echo).

## Controls
- WASD 6 m/s, Space jump, pointer-lock look.
- **LMB hold: inhale** (breath meter fills over 1.5s; a rising hiss; FOV narrows by 6°). A faint wedge on the ground shows the blast cone (50° wide, range 6m → 16m with charge).
  - Holding past 2.0s = cough: 0.6s stunned, no blast. Risk.
- **LMB release: BLAST.** Force up to 22 m/s (scaled by charge) away from you, plus a small upward pop. Enemies hit fly and tumble.
- **Echo:** if the cone hits a wall within its range, show the reflected wedge in the preview. 0.25s after the blast, an echo wave (50% force) emanates from the wall in the mirrored direction.
- **RMB: oompah toot.** A quick small puff (3m range, 8 m/s push, no charge), 0.5s cooldown, for close defense.

## Enemies (clockwork carnival figures: box bodies with wind-up keys spinning on their backs)
| Enemy | Behavior |
|---|---|
| marcher | walks in formation lines at 2.5 m/s, in step; hits you (10 dmg) with a 0.5s arm-swing wind-up. Marchers knocked into other marchers knock them too (dominoes) |
| drummer | while its drum is beating (visible, audible), nearby marchers within 6m are immune to knockback. Time your blasts between its 1s beats, or blast the drummer first |
| cymbal crasher | blocks blasts from the front (cymbal clash, bounces it back at you weakly). Hit it from behind with an echo, or circle around |
| stilt walker | tall; a blast topples it in the blast direction, and its fall crushes whatever it lands on (3m long hit zone) |
| finale: the Calliope | a giant steam-organ wagon that rolls around the plaza firing pipe blasts at you (visible expanding rings, 1s charge). Blast INTO its ring as it arrives (within 0.3s) to reflect it back: 3 reflections crack its boiler, then blast the boiler 3 times |

- You: 100 HP, regen after 4s. Enemies die when knocked into the canal, spikes, or hit by a toppled stilt walker, or when they take an impact against a wall above 12 m/s.

## Session
- Title: "TUBA — hold to breathe in, release to blast." Click to start.
- Stage 1 "Warm-up": marchers only; a canal to knock them into.
- Stage 2 "Percussion": drummers.
- Stage 3 "Cymbals": crashers; echoes become necessary.
- Stage 4 "Stilts": stilt walkers and the carousel.
- Stage 5 "The Calliope": finale.
- Ending: the carnival lights go out one by one as a last low note sounds; stats: blasts, echo kills, domino chains, time.
- Death restarts the current stage.

## Must feel
- The inhale: rising hiss and a slight camera pull-back; the breath bar glowing.
- The BWAAAMP: a deep brass synth (sawtooth + low-pass sweep, pitch by charge), a dust ring expanding along the ground, screen shake, 50ms hit-stop when it hits 3+ enemies.
- Enemies tumbling with clanky metal sounds; dominoes chaining visibly ("x4 DOMINO").

## Pitfalls
- The cone preview must match the actual hit test (angle and range).
- Echo geometry: simplify walls as axis-aligned boxes; reflect the blast direction across the wall normal.
- Knockback physics: velocity + gravity + ground friction; clamp speeds; enemies recover after landing (0.8s).

---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat. Recent picks (Zid, Meter, Route 93, Bell, Frequency) each took ONE familiar physical feel and bent it with a twist the player feels in their hands or eyes.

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
