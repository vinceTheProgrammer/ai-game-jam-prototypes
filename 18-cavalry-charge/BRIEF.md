# Cavalry Charge (3D) — seed 'Leipzig' (Battle of the Nations, 1813) + melee combat
Angled top-down 3D battlefield. You lead a squad of ~12 cavalry (boxes with lances). The leader (you) steers toward the mouse ground point; the squad follows in a wedge (boids-follow). Speed builds when moving straight, drops on sharp turns. Charging into enemy infantry: damage = squad speed; enemies are scattered/killed (bodies fly, hit-stop).
Enemy infantry stand in blocks; some form SQUARES with bayonets (visibly spiky on all sides) — hitting a square head-on at speed kills your riders; you must bait them (squares can't move fast) or hit them after artillery breaks them. Enemy artillery fires telegraphed shots (red landing circle). Line infantry volley (telegraph: smoke puffs then damage in a cone) — charge them from the flank.
Depth: momentum, flanking, choosing targets; riders lost are gone, pick up reinforcements at your flag (limited). Level = clear the field; score = enemies routed.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, MeshLambert/Standard flat colors, directional+ambient light, fog. Single index.html, < 500 lines.
