# Salt Herd (3D) — seed "Deh-e Shur" (desert village, "salt village") + swarm/herding
Top-down-ish angled 3D desert. You are a dog; the dog runs toward the mouse cursor's ground point (raycast onto ground plane). 20-30 goats (boids: separation, cohesion, alignment, and strong flee from dog within radius). Goal: push goats into a walled pen with an opening. Goats inside pen count; goats are scored when inside.
Timer: a sandstorm wall slowly approaches from one edge; goats it touches are lost. Level ends when storm covers map: score = goats penned. Then next level: more goats, pen placed elsewhere, rocks as obstacles. Holding mouse button = dog BARKS: larger flee radius but dog moves slower (tactical choice).
Show count penned / total. Goats bleat-pop when entering pen.

## Rules for every prototype
- Intuitive: at most ONE line of on-screen instructions. Player must be acting constantly (no waiting phases).
- Juice that matters: screen shake / pop / particles on key hits, score popups. Instant restart (R or click) after game over, show score + best (localStorage wrapped in try/catch).
- 3D: three.js via <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}</script> and <script type="module">. Primitives only (boxes, spheres, cones), flat MeshLambert/Standard colors, one directional + ambient light, fog for depth. Single index.html, < 450 lines.
