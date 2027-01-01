# KEEPER (3D, first person) — seed "Nacional Futebol Clube" (football)
**Fun hypothesis:** first-person goalkeeping as a reading game. The striker's body language telegraphs the shot (hips, plant foot, a stutter for feints). You commit to a dive at the right moment and fingertip it wide in slow motion.
**The moment we want:** the star striker's hips say left. You wait for the stutter, they switch, and you dive right just in time: slow-mo, fingertips, POST.

## View and controls
- You stand on the goal line in a stadium: green pitch, white lines, goal frame, net, and crowd stands of colored dots.
- Two big gloves are visible in view.
- **Mouse:** moves your glove target within the goal plane (a reticle on the goal mouth).
- **A/D:** shuffle along the line (3.5 m/s).
- **LMB:** DIVE toward the reticle.
  - Fast lunge: 2.6m reach in 0.22s, the camera rolls with the dive, then 0.7s recovery on the ground. You're committed.
- **RMB held:** SET hands for a catch. Slower to move (reticle speed x0.6).
  - A ball hitting the glove center while set = CATCH (bonus, clean).
  - Otherwise any glove contact = PARRY: the ball deflects by the contact normal, which may go wide, over the bar, or rebound into play.
- Standing still covers about 0.6m around your body automatically (a body block).

## Strikers
Box-figure humans with a visible torso, hips and legs.
- **Run-up:** 1.2–2s.
- **Tell:** 0.35s before contact, the hips rotate toward the intended side, and the plant foot lands pointing there.
- **Feinter:** shows a hip turn one way, does a 0.15s stutter step (visible hitch), then re-turns to the real side 0.18s before contact.
- **Shot types:** low drive (fast, 26–30 m/s), placed curler (22 m/s with Magnus lateral curve), chip (slow, high arc — punishes early dives).

## Ball
- Projectile with gravity plus lateral curve acceleration, a trail, and spin visible.
- Distance 11m (penalty) gives 0.4–0.55s of flight, so you must partly read the tell.
- **Save slow-mo:** when the ball comes within 1.2m of a glove, time scale drops to 0.35 for 0.35s of real time, then snaps back.
- Post or bar hits clang. Goals ripple the net, with a crowd roar (noise burst).

## Session: a cup run
1. **Group stage:** 5 penalties.
2. **Quarter-final:** open play. Crosses come in from the wings, and two attackers run in to head or volley. Position well and come off the line with W to punch.
3. **Semi-final:** free kicks over a wall of 4 defenders (the curl matters).
4. **Final:** a penalty shootout vs "EL MAESTRO", who feints 60% of the time. Sudden death after 5.

- You need at least 3 of 5 saves (or a win) to advance; failing replays the round.
- **Ending:** a trophy lift with stats: saves, catches, fingertips.

## Must feel
- The dive is explosive (FOV kick, camera roll, whoosh).
- The slow-mo makes the save.
- Tells are readable once you know to watch the hips, with no UI arrows.
- Catches thump; parries slap.

## Pitfalls
- Strikers must not be psychic or impossible: keep the shot targets inside the goal and reachable with a correct read.
- Tells must be animated on the body, not shown as icons.
- Keep the reticle inside the goal frame.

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
