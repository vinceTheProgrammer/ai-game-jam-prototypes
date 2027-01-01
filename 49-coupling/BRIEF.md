# COUPLING (3D, first person) — seeds "Freetown station" / "Steelend" (rail and steel)
**Fun hypothesis:** you defend a speeding freight train from its roof. Raiders leap aboard. Your big move is to pull the coupling pin between two cars: everything behind you detaches and falls away down the track, raiders and all. Each pin you pull kills everyone back there, but you lose that cargo, and the train gets shorter.
**The moment we want:** four raiders swarm the last three cars. You sprint back, drop to the coupling, pull the pin: CLANK, the cars drift back, slowly at first, raiders flailing, then shrink into the distance as the train surges ahead.

## World
- The train stays at the origin and the world scrolls backward: a desert at golden hour, a flat ground plane with scrolling rocks and cacti, telegraph poles zipping by, occasional bridges and tunnels.
- The train: a locomotive at the front + 9 freight cars (boxcars 12m long, 3m wide, roofs at y=4, gaps of 1.2m between cars). Each gap has a visible coupling with a big pin lever you can interact with from the roof's end (leaning over).
- The train sways (gentle roll on the camera, ±1.5°) and rattles.

## Controls
- WASD 6 m/s on the roof, Space jump (6.5 m/s up; the gaps are easy to jump), Ctrl/C crouch (ducks under low bridges; slower), pointer-lock look.
- **LMB: kick/punch.** Short range (1.8m), knocks a raider back 4m. Raiders knocked past the roof edge fall off (dead).
- **E (look at a coupling within 2.5m): pull the pin** (0.4s action). All cars behind that coupling detach and decelerate away (−3 m/s² relative), taking everyone on them.
  - When you look at a coupling, the cars that WOULD detach tint red. If you're standing on them when you pull... you can't: pulling requires standing on the front side (the pin is reached from the front car).
- Falling off the train = restart the stage.

## Raiders
| Raider | Behavior |
|---|---|
| jumper | rides alongside on a horse (a box horse), leaps onto the roof (1s wind-up crouch on the saddle), then melees (15 dmg, 0.5s wind-up) |
| gunman | rides alongside and shoots after a 0.8s aim (a muzzle glint + red laser-ish line); duck behind roof vents or crouch. 10 dmg |
| climber | climbs the ladders at car ends and pops up at the couplings (they take 2s to climb; you can kick them off mid-climb) |
| finale: the Bandit Engine | an armored locomotive on a parallel converging track, pushing a boarding ramp. Raiders pour across. The second-to-last car of YOUR train is loaded with dynamite: pull its pin when the Bandit Engine is right behind it (a marker shows the sweet spot) to blow it up |

- You: 100 HP, regen after 5s.
- Score: cargo value kept (each car worth 100) + raiders killed. Detaching cars loses their value, so there's a real trade-off.
- Each detached car makes the train 5% faster (outruns horse riders: fewer new raiders).

## Hazards
- Low bridges: a bridge appears ahead with a horn blast 2.5s before; crouch or be swept off (death).
- Tunnels: darkness for 4s; raiders inside are only lit by lanterns.

## Session
- Title: "COUPLING — defend the train. E at a coupling to cut the cars loose." Click to start.
- Stage 1 "Departure": a few jumpers; learn kicks and one pin pull.
- Stage 2 "Riders": gunmen + bridges.
- Stage 3 "Ladders": climbers at dusk.
- Stage 4 "Tunnels": night, tunnels.
- Stage 5 "The Bandit Engine": finale.
- Each stage restores the full train (new cargo) at the start.
- Ending: the train pulls into a station at dawn; stats: cars saved, raiders thrown off, pins pulled, time.

## Must feel
- Speed: wind noise, speed lines, the rhythmic clack of the rails.
- The pin pull: a heavy CLANK, a jolt, then the gap widening; cars recede smoothly into the distance.
- Kicks knocking raiders off the roof with a satisfying arc and tumble.

## Pitfalls
- The train cars are static in train-space; detached cars simply move backward with increasing speed and are removed after 200m.
- Raiders must be easy to see against the sky (dark silhouettes with a red bandana accent).
- Keep stage 1 slow and sparse.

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
