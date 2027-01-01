# Potter Wasp (3D, third-person) — seed 'Alastor mocsaryi' (a potter wasp) + boss fight
You are a wasp flying in a 3D garden arena (WASD move on horizontal plane, SPACE up / SHIFT down, camera follows behind; mouse aims camera yaw when held). A giant spider sits in a huge web strung between 6 anchor posts.
Boss: spider has 3 telegraphed attacks (glow/wind-up 0.8s): lunge along a web strand, spit web blob (slows you), sweep leg. After each attack it is briefly exposed — glowing abdomen = weak spot. Click = dash-sting (short fast dash forward, 1s cooldown): hitting the weak spot does big damage, elsewhere tiny.
Depth: the web is the arena. Dash-stinging a web ANCHOR post's strand cuts it (strand disappears); spider loses mobility on that side and lunges become predictable, but it spends time repairing (which exposes it = opening). Phase 2 at 50% HP: faster, spawns small spiderlings that chase you (sting kills). Boss HP bar, your 5 HP. Win/lose screen with time.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, MeshLambert/Standard flat colors, directional+ambient light, fog. Single index.html, < 500 lines.
