# SLIPSTREAM (3D, chase camera) — seed "1964 Volta a Catalunya" (cycling stage race)
**Fun hypothesis:** in cycling, the rider behind is pulled along for free. Tucking into a rival's slipstream charges your legs; you spend that charge on an ATTACK burst, and an attack that brushes a rival shoulder-barges them (this is a dirty, brutal race). One positioning verb (where you sit in the pack) feeds speed, energy and violence. It's a race, so you always know the goal: finish ahead.
**The moment we want:** you sit glued to the leader's wheel for the whole climb, the draft meter glowing full. On the last hairpin you swing out, fire the attack, clip the leader's shoulder so he wobbles into the hay bales, and sprint past the finish banner alone.

## Scene
- three.js, chase camera 5 behind/2.2 above the player's bike. A winding road (a ribbon mesh along a spline; width 8m) through Catalan hills: hay bales and stone walls at the edges, cliff drops on mountain stages, crowds (simple colored boxes) near the finish. Bikes = box frame + two torus wheels + capsule rider; each rival has a jersey color.

## Controls
- **Mouse X (or A/D): steer** across the road (lateral speed 5 m/s). **W / hold LMB: pedal hard** (accel; burns stamina). Releasing coasts.
- **Space / RMB: ATTACK** (needs at least 30% draft): a 2s burst at +40% speed that drains the draft meter; during an attack, touching a rival shoulder-barges them (they wobble and lose 50% speed; if they're near the road edge they crash into the bales with a tumble).
- Speed model: base cruise 12 m/s, pedaling up to 16 m/s, slopes change it (climb -4, descent +6). Stamina 100 drains while pedaling; in a slipstream it refills and the draft meter fills.

## The slipstream
- A cone behind every rider (3–8m behind, 1.2m to each side). Inside it: a visible wind-streak effect, a whoosh sound, the draft meter fills 20%/s, drag is reduced (+2 m/s free speed).
- Packs: several riders in a line make a longer slipstream (a "train"): being 4th in a train fills faster.

## Rivals (AI)
- 11 rivals ride a racing line with small variations; each has a personality: **Domestique** (steady pace-setter, good to draft), **Brute** (barges you back when you pass close: 0.6s tell, he leans toward you), **Sprinter** (weak on climbs, explosive at the end), **Climber** (attacks on slopes).
- AI riders also draft and attack each other (so the pack reshuffles by itself).

## Objective/stakes
- HUD: position "7th / 12", distance to finish bar, stamina and draft meters. Stage goal: finish in the top 3 (top 1 in the finale). Crashing (hitting a wall/bale at speed or being barged into one) costs 3s to remount.

## Session
- Title: "SLIPSTREAM — steer with the mouse, ride behind rivals to charge, Space to attack." Click/Space to start.
- Stage 1 "Coast Road" (flat, 1.2 km): learn drafting; top 3.
- Stage 2 "Vineyards" (rolling): brutes appear.
- Stage 3 "Col de Montseny" (long climb then descent with cliff edges): attacks on the descent.
- Stage 4 "Crosswind" (gusts from the side shift the slipstream cones diagonally, shown by flags).
- Finale "Montjuïc" (circuit, 2 laps): win outright.
- Ending: podium screen; stats: barges, time drafted, top speed, positions gained. Fail = restart stage.

## Must feel
- Speed: FOV widens with speed (60 → 75), wind noise, road-edge streaks.
- The barge: hit-stop 60ms, clatter sound, the rival wobbles and tumbles believably.

## Pitfalls
- Keep stages short (about 90s each).
- Make slipstream cones readable (wind streak particles behind riders) so positioning feels deliberate, not arbitrary.
- AI must not be unbeatable: top speed equal to the player's, and they tire too.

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
