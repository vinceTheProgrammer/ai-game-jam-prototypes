# ROUTE 93 (3D, first person) — seed "U.S. Route 93 in Nevada" (a desert highway at night)
**Fun hypothesis:** a night drive where the pursuer exists ONLY in your rear-view mirror.
- Checking the mirror costs you attention; looking back freezes it but blinds you to the road.
- Tension comes from juggling speed, curves and glances, not from combat.

**The moment we want:** the mirror shows the pale thing much closer than last time. You floor it into a curve too fast, the tires squeal, you hold it, and it falls back.

## View and controls
- Driver's-seat view: dashboard (boxes), a steering wheel that rotates with input, speedometer needle, and headlights (two SpotLights). Black desert with faint starlight and fog.
- A rear-view mirror sits at top center.
  - A second PerspectiveCamera faces backward, rendered to a WebGLRenderTarget (256x96) and shown on a plane in the mirror frame, attached to the main camera.
  - The pursuer mesh is on a layer only the mirror camera renders (use camera.layers), so it is invisible in the main view.
- **Controls:**
  - W throttle, S brake, A/D steer. The mouse looks around a little (±25° yaw, ±15° pitch).
  - **Hold SPACE:** turn your head to look back (the camera yaws 160° over 0.25s).
  - While looking back, the main camera also renders the pursuer's layer: you see it for real and it FREEZES. But the road is behind you, so you steer blind.
- **Road:** a procedural ribbon mesh generated ahead in chunks from a smooth spline (gentle S-curves, occasional sharp bends with warning signs, hills), with dashed center lines and reflective roadside posts caught by the headlights.
- **Driving:**
  - Arcade car: speed 0–55 m/s (shown as km/h), steering angle scaled down at high speed.
  - Lateral slip: if the curve demand exceeds grip, the car drifts outward with a tire squeal (filtered noise).
  - Off-road (past the shoulder): heavy deceleration, camera rattle and gravel sound.

## The pursuer
- A tall thin pale figure of capsules with two glowing eyes. It "drifts" along the road behind you.
- Its distance is d (starting at 120m). Each second d changes by (yourSpeed − pursuerSpeed).
- pursuerSpeed ramps by stage (30 → 50 m/s), and it surges +10 m/s for 2s at random moments (the mirror flickers as a tell).
- While you look back: d does not decrease, and it is pushed back +8 m/s.
- At d < 25: headlights flicker, a heartbeat thumps (WebAudio, faster as it nears), and the radio hisses.
- At d ≤ 0: a white flash and a loud sting, then restart the current stage.

## Session
The drive to Las Vegas, 5 stages marked by mile signs (each about 60s):
1. **Empty road:** learn the mirror.
2. **Curves:** mountain pass.
3. **Cattle:** cows stand on the road (boxes with heads) and must be avoided; a collision stops you dead.
4. **Fog bank:** the mirror goes blurry and dim, so rely on the heartbeat.
5. **Finale:** 120 seconds, fastest pursuer, with an oncoming truck whose headlights blind you.

- **Ending:** the Las Vegas glow on the horizon grows into lights and the pursuer dissolves in the mirror. Stats: time, closest call (min d), glances taken.

## Must feel
- Engine hum (oscillator pitch tied to speed).
- Camera vibration rising with speed.
- Mirror glances feel tense.
- The pursuer grows in the mirror as it nears.
- Squeals on slides.

## Pitfalls
- The mirror must actually work (render target plus a second camera each frame).
- The pursuer must never be visible in the main view except while looking back.
- Road generation must be seamless and never run out ahead; recycle chunks behind you.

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
