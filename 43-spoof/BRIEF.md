# SPOOF (2D, top-down) — seed "563rd Electronic Warfare Squadron"
**Fun hypothesis:** you fly a small electronic-warfare jet with NO guns. Enemies launch homing missiles at you. Hold the mouse button to broadcast a fake radar signature, a ghost of your jet at the cursor, and every missile nearby turns to chase it. Drag the ghost through enemy ships and make their own missiles do the killing.
**The moment we want:** six missiles on your tail, lock-on beeps screaming. You pop the ghost, drag it in a loop around the cruiser, and all six trails bend away from you and slam into the cruiser in a chain of explosions.

## Screen
- 960x540 letterboxed canvas, a dark sea with a faint radar grid. A whole sortie fits on one screen (no scrolling).

## Controls
- **WASD: fly.** Acceleration 900 px/s², max 260 px/s, drag when no input. The jet faces its velocity.
- **Hold LMB: SPOOF.** A ghost jet appears at the cursor, clamped to 350px from your jet (draw a thin tether line). Missiles within 260px of the ghost retarget to it over 0.15s.
  - Battery: 4s of spoofing, recharging after 1s idle at 1 unit/s (so ~4s for a full refill). Battery bar under the jet.
  - While spoofing, your jet slows to 60% max speed.
  - On release, missiles hunt the nearest signal again (your jet) after a 0.5s confused wobble.
- No other buttons. Space does nothing (or also spoofs, as an alternative).

## Missiles
- Speed 300 px/s (faster than you), turn rate 2.4 rad/s (so a tight turn or juke makes them overshoot), fuel 7s then they fizzle and fall.
- Missile hits anything solid (enemy, another missile, you): explosion radius 40px that damages everything in it and detonates other missiles (chains!).
- Max 30 missiles alive.
- Lock-on warning: beeps that speed up with the nearest missile's distance to you.

## Enemies
| Enemy | HP | Behavior |
|---|---|---|
| SAM site | 1 hit | ground launcher, fires 1 missile every 3s after a 0.8s red launch glow |
| gunboat | 2 | sails around, fires spreads of dumb flak (slow dots, 180 px/s) that can NOT be spoofed, so dodge |
| radar tower | 1 | while any tower is alive, the ghost flickers and only holds missiles 50% of the time. Kill towers first |
| interceptor | 1 | fast jet (320 px/s) that chases you and rams; only missiles kill it |
| finale: the Carrier | 6 hits | huge ship: 4 launchers fire salvos of 3. Its deck hatches open for 2s after each salvo; missiles only damage it through an open hatch |

- You: 3 hits (shield pips). Brief 1s invulnerability blink after a hit.

## Session
- Title: "SPOOF — WASD fly, hold mouse to spoof the missiles." Click or Space to start.
- Sortie 1 "First Light": 2 SAM sites.
- Sortie 2 "Flak": SAMs + gunboats.
- Sortie 3 "Static": radar towers guarding SAMs.
- Sortie 4 "Bandits": interceptors + SAMs.
- Sortie 5 "Carrier": the finale.
- Each sortie ends when all targets are destroyed; short "SORTIE CLEAR" card, then the next.
- Ending screen: missiles redirected, best chain, hits taken, time, "R to replay".
- Death restarts the current sortie.

## Must feel
- The bend: when the ghost appears, missile trails visibly swing toward it with a rising "whoosh"; the ghost crackles with glitch lines.
- Chain explosions: each adds 40ms hit-stop (capped), rising pitch, "x4 CHAIN" popup.
- Smoke trails (fading line segments), flashing enemy telegraphs, the lock-on beeps.

## Pitfalls
- Missiles must not be able to hit you unless they physically touch you.
- Turn rate caps are what make juking possible: never let missiles steer instantly.
- Ghost range clamp must be visible (tether line) so the player understands why the ghost stopped.
- Keep sortie 1 very gentle: slow launches, so the player discovers the ghost trick safely.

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
