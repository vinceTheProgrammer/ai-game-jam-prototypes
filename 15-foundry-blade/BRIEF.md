# Foundry Blade (3D, first-person sword) — seed 'ministers of factories' + sword/timing
Dark foundry arena lit by orange furnace glow. Automaton enemies (box-bodied robots) approach and swing. Before a swing they raise their glowing arm in one of 4 directions (up/down/left/right) for ~0.7s.
Your blade: its position follows the mouse direction from screen center as one of 4 quadrants (shown clearly, blade model tilts). Holding the blade in the SAME direction as the incoming swing when it lands = PARRY (big clang, spark burst, enemy staggered 1s). Click = slash in the blade's direction; slashing a staggered enemy = heavy damage/dismember (parts fly). Slashing an unstaggered enemy that is guarding that direction (their guard arm shown) does nothing.
Depth: multiple enemies at once — you must turn to face (WASD strafe) and juggle timings; a perfect parry (last 0.15s) refills stamina; slashes cost stamina. Later: heavy automatons with 2-hit combos. Waves, 5 HP, score.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, MeshLambert/Standard flat colors, directional+ambient light, fog. Single index.html, < 500 lines.
- First person: click canvas to requestPointerLock, mouse look (yaw/pitch clamp), WASD move. Show "click to play" overlay when not locked.
