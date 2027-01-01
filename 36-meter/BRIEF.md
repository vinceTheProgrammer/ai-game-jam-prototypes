# METER — seed "Francis Turner Palgrave" (an anthologist of poetry: meter and verse)
**Fun hypothesis:** rhythm combat with a meaningful, readable target. Each enemy wears its rhythm pattern. You pick whom to strike, tap their pattern on the beat, and your taps become the melody, so a clean chain sounds like you're playing the song.
This fixes Signal Surfer's "arbitrary precision": the target is always a visible, musical pattern.

**The moment we want:** three enemies step in from different sides. You sweep the cursor across them, tapping dum-da, da-da-DUM, dum-dum, and each kill rings a note of a rising phrase.

## Music and clock
- WebAudio sequencer at BPM 100 in stage 1, rising to 132 in the finale. Kick on every beat, soft pad chords per bar, pentatonic scale.
- Schedule with audioCtx.currentTime and a lookahead scheduler.
- **Input timing:** compare the input time (audioCtx.currentTime at the event) against the 8th-note grid.
  - Window: ±110ms OK, ±45ms PERFECT.
  - The `[` and `]` keys adjust a latency offset (±10ms), shown small in a corner.
- **Visual metronome:** the player's ring pulses every beat, and a bottom timeline shows beat ticks sliding toward a now-line.

## Player and enemies
- The player is a poet-knight glyph at screen center.
- Enemies spawn at the edges and advance in discrete steps ON beats (one step per beat, 40px), so their timing is readable.
- Each enemy has a pattern shown over its head as a mini staff of 2–5 notes on an 8th-note grid:
  - light notes = small dots (LMB)
  - heavy notes = big filled dots (RMB)
  - rests = gaps
- **Target:** the enemy nearest the mouse cursor is targeted, with a highlight ring and its pattern enlarged.
- **Striking:** the pattern can start on any beat.
  - Each correct note lights that dot, plays a melodic note (pitch rising along the pattern) and throws a slash arc at the enemy.
  - Completing the pattern kills it: a shatter into syllable particles and a chord.
  - A wrong button or off-grid timing resets that enemy's pattern (dissonant note), and it immediately takes an extra step.
- Enemies reaching the player deal 1 damage (out of 5 HP) and vanish.
- **Shielded enemies (🛡):** the pattern must be played twice.
- **Combo:** consecutive kills with no mistakes. Every 4 combo adds a music layer: hi-hats, then arpeggio, then lead doubling your notes. A mistake drops the top layer.

## Session
Four "cantos" plus a finale:
1. quarter notes, LMB only
2. heavy notes added
3. 8th notes
4. syncopation and rests
- **Finale, "THE EPIC":** a boss with a 16-note pattern shown in 4 sections (one per bar). While you play, minions with short patterns keep stepping in, so you must switch targets between sections.
- **Ending:** your performance replays as a melody with stats (accuracy, perfects, max combo).

## Must feel
- Tight audio timing.
- Each note of yours is musical and never clashes (pentatonic).
- The kill chord is satisfying.
- Music layers swelling with the combo.

## Pitfalls
- Don't use setTimeout for musical timing; schedule from audioCtx time.
- Patterns must be legible at a glance: big enough, with contrasting light and heavy dots.
- Enemies must step on the beat, not glide.
- Audio starts on the first click.

---
## House rules (all prototypes)
**What playtesting taught us:** the fun ones had ONE tactile verb that feels good within 3 seconds, a cost or risk attached to every use of it, readable threats, and outcomes that grow or chain. Failures were chores (upkeep loops), awkward controls, copies of a genre's standard template, arbitrary precision targets and low threat.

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
- Single `index.html`, under ~700 lines.
- The rAF loop is scheduled first, dt is clamped to 0.05, and every frame runs inside try/catch.
- 2D: vanilla JS + canvas, with the canvas scaled to fit the window (letterboxed).
- 3D: `<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script>` + `<script type="module">`, primitives only.
- First person: click to requestPointerLock. Show a "click to play" overlay and pause whenever the lock is released.

**Self-check before you finish:** re-read the "Must feel" list and "Pitfalls" above and confirm that each item is actually implemented (grep your own code). Fix any gaps, then syntax-check.
