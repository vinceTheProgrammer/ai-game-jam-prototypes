# KUZUSHI (2D, top-down) — seed "2014 Judo Grand Slam Paris"
**Fun hypothesis:** judo's kuzushi means breaking an opponent's balance by using their own force. You never hit anyone. Attackers charge you and you GRAB and REDIRECT their momentum: their speed plus your pull decides where they fly. One verb (grab-and-fling) handles every situation: dodge a charge, throw an enemy into another, into a wall, off the mat, or through a wave of thrown bottles.
**The moment we want:** three brawlers charge from three sides. You grab the first at the last instant, swing him in an arc, and release him into the other two: all three tumble off the edge of the dojo platform in a chain of thuds.

## Screen
- 960x540 letterboxed. A square raised mat (tatami) in the middle (about 620x460), surrounded by a dark drop. Top-down, simple circles with a facing notch for bodies.

## Controls
- **Mouse: move.** The player (blue judoka, r=16) walks toward the cursor (max 220 px/s, spring-follow, stops within 6px).
- **Hold LMB: GRAB.** Grabs the nearest enemy within 44px (a grip line appears). While held, the enemy orbits you on a rope of length 40; moving the mouse swings them: their velocity = their momentum + your swing. The enemy's incoming speed is conserved into the swing (a fast charger swings fast: that's the point).
- **Release LMB: THROW.** The enemy flies off along its current tangential velocity (at least 380 px/s, capped 1100), with friction 1.8/s. Thrown bodies knock down anyone they hit (transfer 70% speed, chain), smash into walls/pillars (stun 1.5s) and fall off the mat edge (eliminated, "IPPON!").
- Grab has a 0.25s cooldown after a throw. Grabbing a charger within 0.15s of impact = "PERFECT" (slow-mo 0.3s, throw power x1.5).

## Enemies (each demands a different use of the verb)
- **Brawler** (red, r=16): walks, then telegraphs a charge (crouch + red line 0.6s), charges at 420 px/s in a straight line. Hits you = 20 damage + knockback.
- **Heavy** (dark red, r=24): too heavy to swing alone: you can grab but only pivot it slowly; must be knocked off by throwing OTHER enemies into it (needs 2 hits) or baited into charging past the edge.
- **Knife** (orange, r=14): circles at range 120, lunges fast (0.4s tell). Grabbing during a lunge disarms (grabbing a non-lunging knife gets you cut for 10).
- **Thrower** (purple): stands at the mat edge, lobs bottles (shadow shows landing spot 0.8s). A thrown body in flight destroys bottles.

## Stakes / objective
- HUD: HP bar (100), "IPPON 3/8" counter, combo. Stage = eliminate the listed enemies. Enemies never get stuck: anyone idle for 6s walks toward you.
- Chains: each extra enemy knocked by the same throw = +1 combo, "DOUBLE/TRIPLE/ETC".

## Session
- Title: "KUZUSHI — move with the mouse, hold to grab, release to throw." Click/Space to start.
- Stage 1 "Dojo": 4 brawlers one at a time, then two at a time. Teaches grab-at-the-charge.
- Stage 2 "Pillars": four pillars on the mat; wall slams stun; 6 brawlers.
- Stage 3 "Heavyweight": 2 heavies + brawlers to use as ammunition.
- Stage 4 "Back Alley": knives and throwers; the mat edge is fenced, fences break after 2 slams.
- Stage 5 "Rooftop": the mat shrinks over time (edge tiles crumble with warning).
- Finale "The Sensei": a boss (r=22) who can also grab and throw YOU toward the edge (telegraphed by a blue grip flash 0.5s; grabbing him back in that window = counter-throw "REVERSAL"). 3 throws into walls/edge to win.
- Ending: stats: ippons, perfects, biggest chain, time. Death = restart stage.

## Must feel
- The swing: the held enemy visibly arcs with motion trails; swinging a fast charger feels like a slingshot.
- Impacts: hit-stop 60ms, shake, thud sounds pitched by speed; IPPON text slams in.

## Pitfalls
- The grab radius must be generous (44px) and show a faint ring when an enemy is grabbable.
- Don't let enemies stack inside each other: simple circle separation.
- The heavy must never be a softlock: after 25s it charges recklessly and can go off the edge on its own.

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
