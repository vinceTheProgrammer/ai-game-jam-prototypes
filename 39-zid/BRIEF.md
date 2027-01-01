# ZID (3D, first person) — seed "Zid" ("wall" in Serbo-Croatian)
**Fun hypothesis:** earth-bending with exactly ONE wall. Click to slam a stone slab up out of the ground where you look: it launches anything standing there, blocks arrows and becomes terrain. Raising a new wall crumbles the old one. Right-click shoves the wall forward like a bulldozer. Kills come mostly from physics: launching and pushing enemies off the floating arena.
**The moment we want:** a charger sprints at you; you raise the wall under its feet, it cartwheels into the void, and then you raise the wall under YOURSELF to leap onto a pillar as arrows thud into it.

## Arena
- A floating circular stone arena (radius 28m) over a foggy void, with a few pillars, broken rims and lower ledges.
- The edges are clearly marked with glowing runes.

## Controls
- WASD (7 m/s), Space jump (8 m/s up, gravity 22), pointer-lock mouse look.
- **LMB: RAISE.**
  - The aim point on the ground is shown as a glowing outline preview of the slab (4m wide, 3m tall, 0.8m thick), oriented perpendicular to your view. Max 20m.
  - The slab erupts in 0.12s. Rumble, dust burst, camera shake scaled by distance.
  - Any entity whose feet are on the slab's footprint is LAUNCHED: velocity up 13 m/s plus 6 m/s along the slab's normal away from you.
  - Aiming at your own feet launches you: a super-jump of about 7m high.
  - Raising a new slab makes the previous one crumble (debris falls and fades).
  - 0.45s cooldown.
- **RMB: SHOVE.** The current slab slides away from you at 18 m/s for 1.2s, bulldozing enemies with strong knockback. Enemies pinned against pillars are crushed. 2s cooldown.

## Enemies (box figures)
| Enemy | Behavior |
|---|---|
| charger | sprints at you and stuns itself on hitting the wall |
| archer | keeps distance and fires arrows with a visible arc and 0.6s draw telegraph; the wall blocks arrows |
| shieldbearer | immune from the front, so launch it from under or shove it off |
| bomber | lobs bombs; they bounce off the wall, and shoving the wall sends bombs back |
| golem (finale) | 3 launches to topple; smashes slabs on contact. Toppled, its glowing back core is exposed: walk up and punch it with LMB on the core at close range |

- Damage to you: chargers 20, arrows 10, bombs 25. 100 HP, regenerating slowly after 4s without damage.
- Falling off the arena = restart the wave.

## Session
- 6 waves of escalating mixes, then the golem finale.
- Wave text: "WAVE 3 — ARCHERS".
- **Ending:** the arena stands silent, with stats: launches, shoves, enemies sent into the void, time.

## Must feel
- The slab eruption is chunky and powerful: hit-stop 50ms when it launches enemies, and enemies spin as they fly.
- The shove reads as a heavy slab grinding.
- Self-launch mobility feels liberating.

## Pitfalls
- Slab placement must not embed the player or enemies in geometry: launch them out instead.
- Enemy pathing can be simple (steer toward the player and avoid the edges unless pushed).
- Keep the number of slabs at exactly 1, plus crumbling debris.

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
