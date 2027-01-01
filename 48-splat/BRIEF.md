# SPLAT (3D, first person) — seed "Blackballed" (a paintball film)
**Fun hypothesis:** a pitch-black arena and a gun that fires glowing paint. Every splat lights the world a little: walls, floors and corners appear as you paint them. The stalkers hunting you are invisible, but paint shows them: hit them and they glow, and when they step through your paint they leave glowing footprints.
**The moment we want:** silence. You've painted a corridor. A trail of glowing footprints starts appearing in your paint, walking toward you. You fire at the empty air above the prints: SPLAT, a dripping figure lights up two metres away.

## World
- A derelict indoor paintball arena: corridors, crates, barrels, ramps, a mezzanine. Built from boxes. The scene is near-black (ambient 0.03, dark fog), so geometry is barely visible until painted.
- No flashlight. Paint is the light.

## Controls
- WASD 5.5 m/s, Space jump, Shift sprint 8 m/s (sprinting makes loud footsteps that draw stalkers), pointer-lock look.
- **LMB: fire** a paintball (fast projectile, 60 m/s, slight drop). Hopper of 30; R reloads in 1.5s. Ammo crates (glowing faintly) refill.
- **RMB: paint grenade** (3 per stage): lobbed, bursts into a 5m splash that paints everything around it.
- The paint color cycles cyan → magenta → yellow per shot so the world becomes colorful.

## Paint
- On hit: place a splat decal (a flat circle of 0.3–0.6m, MeshBasicMaterial, oriented to the surface normal, tiny random rotation) plus a few drip specks. Splats glow fully for 20s, then fade over 10s.
- Cap 600 splats (recycle the oldest).
- Add a cheap glow: each splat also brightens nearby surfaces? Not required; just bright decals against the dark are enough.

## Stalkers
- Invisible (mesh opacity 0). They're revealed by:
  1. Being hit: they become coated and glow for 6s (and move 30% slower), dripping paint specks.
  2. Footprints: whenever a stalker steps within 0.8m of a fresh splat on the floor, it leaves glowing footprints for 6s.
  3. Sound: faint spatial breathing (stereo panned by direction) and a shriek 0.6s before a lunge.
- Stalker: 3 paint hits to pop (bursts into a big paint explosion that lights the area: chain reveals). Lunge damage 25. You: 100 HP, no regen (medkits in some rooms, +40).
- Ceiling clingers (stage 4): crawl on ceilings and drop on you; their drips fall to the floor beneath them as the tell.
- Finale: the Janitor: a big invisible thing that ERASES paint as it moves (splats near it vanish, leaving a dark trail you can track). 12 hits. Only its paint-coated state lets you see it clearly; it cleans itself after 4s.

## Session
- Title: "SPLAT — your paint is the only light." Click to start.
- Stage 1 "Warm-up": no stalkers; find and shoot 8 hidden targets (they glow when hit) while learning to paint the dark.
- Stage 2 "Breathing": 3 stalkers.
- Stage 3 "Maze": a tight maze with 5 stalkers.
- Stage 4 "Ceiling": clingers.
- Stage 5 "Dry": little ammo; use grenades well.
- Finale: the Janitor.
- Ending: the whole arena is revealed as a colorful paint-covered space; stats: shots, hits, % of the arena painted (approx from splat count), time.
- Death restarts the current stage.

## Must feel
- Shooting: a pneumatic THWOCK with a slight kick, the ball visible in flight (small glowing sphere).
- The splat: a wet SPLAT sound and a decal that pops in slightly oversized then settles.
- Footprints appearing one by one toward you: pure horror.

## Pitfalls
- Decals must sit slightly off the surface (0.01m along the normal) to avoid z-fighting.
- Use raycasts against the level meshes for projectile hits (check the segment each frame).
- The level must be navigable while dark: give it simple readable layout and faint emissive edge strips at floor level (very dim) so the player isn't fully blind.
- Stalkers should be slow enough (3 m/s walk, lunge from 3m) that a first-timer survives stage 2 on try 1–2.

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
