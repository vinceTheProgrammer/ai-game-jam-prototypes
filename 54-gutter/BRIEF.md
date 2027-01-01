# GUTTER (2D, side view) — seed "Tower Comics"
**Fun hypothesis:** the screen is a comic page split into panels, and the gutters (white borders between panels) are solid walls you can DRAG. Dragging a border resizes panels: squeeze a panel to crush the thugs inside, widen your hero's panel, or slide a gutter into a bullet's path. One verb (drag a border) is attack, defense and movement.
**The moment we want:** four goons crowd the panel next to the hero and start shooting through an open door. You drag the gutter across: the bullets splat against the white line, then you keep pushing and the goons are squashed against the far border in a burst of "KRUNCH!" lettering.

## Screen
- 960x540 letterboxed. A comic page: 3 columns x 2 rows of panels (the layout changes per stage). Thick black outlines, white gutters 12px wide, halftone-dot backgrounds, flat pastel colors. Onomatopoeia text pops on impacts.

## The hero
- The hero (caped figure) runs AUTOMATICALLY left/right along the floor of their panel, turning at walls. The player never controls the hero directly. When a door is open in a wall of the hero's panel and that door leads toward the exit (or nothing else to do), the hero walks through it. Goal per stage: get the hero to the EXIT panel (marked "TO BE CONTINUED...").

## Controls
- **Drag a vertical gutter** left/right or a **horizontal gutter** up/down with the mouse (grab within 14px; the gutter highlights yellow on hover). Gutters move at most 900 px/s toward the mouse (no teleporting). Minimum panel size 24px.
- **Right-click a gutter: open a door** in it for 2.5s (a gap the hero or enemies can walk through); cooldown 2s. Doors are how the hero moves between panels.
- Crushing: anything in a panel narrower (or shorter) than its body is crushed ("KRUNCH!"). The hero can be crushed too (the hero's panel is outlined blue as a reminder).

## Enemies
- **Goons** walk inside their panel and shoot at the hero through open doors (bullets stop at closed gutters).
- **Bruisers** push back: your drag slows to 30% against them, so you need a fast run-up drag from further away to crush them.
- **Flyers** move across the top row and drop bombs through horizontal gutters only when a door is open; otherwise bombs burst on the gutter.
- **Ink Blot** (finale): a villain made of ink that seeps slowly through gutters.

## Objective/stakes
- HUD: "Get the hero to the exit panel" + goons left; hero HP 3 hearts. If there's no progress for 30s, a door toward the exit opens automatically.

## Session
- Title: "GUTTER — drag panel borders to crush; right-click a border to open a door." Click/Space to start.
- Issue 1 "Origin": two goons in the next panel; squash them, open a door, walk on.
- Issue 2 "Crossfire": goons in two panels shoot across doors; use gutters as shields.
- Issue 3 "Heavy Hitter": bruisers; fast drags.
- Issue 4 "Splash Page": a 3x3 layout with flyers above.
- Finale "Ink Blot": the villain splits into blobs when crushed; crush every blob before they rejoin (timer ring on each blob).
- Ending page: "THE END" splash with stats (krunches, doors, time). Death = restart issue.

## Must feel
- The drag is heavy and crunchy: an ink-squeak sound while dragging, bodies visibly squash (scale) before popping.
- Comic juice: onomatopoeia for every hit, speed lines, panel shake.

## Pitfalls
- Gutters must never cross each other or create invalid panels (clamp). Keep the layout model simple: a grid of column x-positions and row y-positions per column block is enough.
- The hero AI must be simple and readable: walk, turn at walls, use an open door toward the exit.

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
