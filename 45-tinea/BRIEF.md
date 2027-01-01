# TINEA (2D, side view) — seed "Tinea furcillata" (a moth)
**Fun hypothesis:** real moths can hear bat sonar and dodge it by folding their wings and dropping. You are a moth: flutter wherever the mouse leads, and when a sonar ring sweeps toward you, fold and plummet through it, invisible, then snap your wings open before you hit the ground.
**The moment we want:** a bat's ring races toward you. You fold at the last instant, drop like a stone, the ring washes over you and the bat's dive screams past where you were. You open your wings inches above a spider web and flutter up to the next glowing flower.

## Screen
- 960x540 letterboxed; the level scrolls horizontally (about 4 screens wide) following the moth. A night garden: dark silhouettes of plants, a big moon, glowing flowers.

## Controls
- **Mouse: fly.** The moth flutters toward the cursor with soft follow (spring toward cursor, max 240 px/s), a gentle wobble, wing-flap animation.
- **Hold LMB (or Space): FOLD.** The wings close: the moth drops under gravity (900 px/s²), can't steer, and is INVISIBLE to sonar. Release to open the wings: gravity stops in 0.15s and steering resumes.
- Landing on the ground or in a web while folded: ground = stunned 0.8s (bats can catch you), web = stuck, wiggle the mouse left-right to break free.

## Bats and sonar
- Bats patrol (visible, flapping silhouettes). Every 1.6–2.4s a bat emits a sonar ring: a thick expanding arc (speed 350 px/s, max radius 420px) with a chirp sound.
- If a ring touches the moth while its wings are OPEN, the bat locks on: a red line from bat to moth for 0.5s, then the bat dives along the line at 700 px/s.
- Folding during the lock makes the dive miss (you're falling out of the line). A dive that hits you = death.
- A ring passing within 14px while folded = "CLOSE CALL" (+nectar bonus).

## Goal per stage
- Drink nectar: hover over a glowing flower for 0.6s to empty it (meter fills). Fill the meter to open the way to the stage exit (a lit window at the right end).

## Session
- Title: "TINEA — move the mouse to fly, hold to fold your wings." Click to start.
- Stage 1 "Garden": one bat, slow rings; teach the fold.
- Stage 2 "Webs": spider webs in the low foliage (folding too long is dangerous).
- Stage 3 "Colony": three bats with overlapping rings.
- Stage 4 "Porch Lamp": a lamp pulls you toward it while your wings are open (fold to escape its pull); bats hunt near it.
- Stage 5 "Storm": wind gusts (shown by blowing leaves, 0.8s warning) push you.
- Finale "Moonrise": the colony's exit flight: many bats in a cave mouth you must cross to reach the moon.
- Ending: the moth reaches the moon's glow; stats: close calls, dives dodged, nectar, time.
- Death restarts the current stage.

## Must feel
- The fold: an instant stomach-drop, with the sound cutting to a low hush; opening the wings = a soft flutter burst.
- Rings are readable and tense: thick arcs with fading alpha, a chirp that rises.
- The dive missing you: a whoosh and a motion-blur streak past.

## Pitfalls
- Rings must be visible well before they arrive; never spawn a ring already touching the moth.
- The lock delay (0.5s) is the fairness window: always give it.
- Don't let the moth get stuck under terrain; keep the play space open with ground as a soft boundary.
- Keep the flight feeling floaty but controllable; no inertia beyond the spring.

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
