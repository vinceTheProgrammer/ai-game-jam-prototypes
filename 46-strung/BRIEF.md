# STRUNG (2D) — seed "The Sour Notes" (a band)
**Fun hypothesis:** the battlefield is a guitar. Six strings stretch across the screen and little sour-note critters crawl along them. Grab a string, pull it back and let go: it twangs, the critters on it are flung off, and you play a note. Flung critters landing on a string that's still vibrating get flung again. Your defense is literally your melody.
**The moment we want:** three beetles on the low E. You pull it way back (the creak rising), release: TWANG, they cartwheel up onto the G string, which you pluck a beat later, and they fly off-screen to a chord.

## Screen
- 960x540 letterboxed. Six horizontal strings spaced 60px apart across the middle, from a headstock on the right to a soundhole on the left (the critters' goal). Warm wood background, glowing strings.

## Controls
- **LMB press within 18px of a string: grab it** at that x position. Drag vertically to pull (up to 60px displacement). The string bends as a triangle peaked at the grab point.
- **Release: pluck.** The string vibrates as a standing wave: y(x) = A · shape(x) · cos(ωt) · e^(−t/1.5s), where shape is the triangle from the grab point. A is the pull distance.
- Critters on the string get launched upward/downward with speed proportional to the local displacement at their x (max ~650 px/s) and tumble in an arc.
- Pulling past 60px SNAPS the string (it's dead for 3s, restrings with a sparkle). Risk.
- The note's pitch = the string's open pitch (E A D G B E), raised by fret position: the further left you grab, the higher (up to 12 semitones).

## Critters (sour notes)
| Critter | Behavior |
|---|---|
| beetle | crawls left along a string at 40 px/s; light |
| snail | slow (20 px/s), heavy: needs a pull of >40px to lift off |
| spider | hops between strings every ~3s (arc shown) |
| moth | flies around, lands on a string for 1.5s (pluck it while it's landed) |
| bomb bug | explodes when flung, clearing critters within 60px (useful!) |
| finale: the Discord | a big ugly chord-beast spanning 3 strings. Damage it only by plucking all 3 of its strings within 0.3s (a chord); 6 chords kill it. It advances slowly and spits spiders |

- Flung critters that land on a string stay there (and keep crawling); flung off-screen = killed (+score).
- A critter that reaches the soundhole sours the song: lose 1 of 5 lives, with a dissonant sting.

## Rhythm layer (optional depth)
- A soft metronome at 100 BPM (the soundhole pulses). Plucks within ±90ms of a beat are ON BEAT: 1.5x force and +combo. Off-beat plucks still work fine.

## Session
- Title: "STRUNG — grab a string, pull, release." Click to start.
- 5 songs (~70s of waves each), each adding a critter: 1 beetles, 2 snails, 3 spiders, 4 moths + bomb bugs, 5 everything faster.
- Finale: the Discord.
- Ending: a short replay of the notes you played in the finale as a melody; stats: critters flung, best chain, on-beat %, time.
- Death (5 lives lost) restarts the current song.

## Must feel
- The pull: a creak that rises in pitch with tension; the string glows brighter.
- The twang: a real plucked-string synth (Karplus-Strong or a sawtooth with a fast filter decay), the string blurring in vibration.
- Critters tumbling with little squeals; "x3 RE-FLING" popups when a flung critter is flung again.

## Pitfalls
- Grabbing must be forgiving (18px), and the grab point should not need precision.
- No real wave simulation: use the analytic formula above.
- Critters on a string must sit exactly on its current displacement so they ride the wave.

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
