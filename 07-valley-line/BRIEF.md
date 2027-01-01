# Valley Line (3D) — seed "Gilfach Goch railway station" (Welsh mining valley) + steering/racing
Third-person 3D endless ride: a coal mine cart rushing down a winding valley rail line. 3 parallel rail lanes. A/D or arrows switch lanes (quick smooth slide), SPACE jumps.
Obstacles come at you: sheep standing on a lane (switch), broken track gaps (jump), low tunnel beams (must NOT be mid-jump… keep simple: beams force you to be on ground, just a lane obstacle). Coal lumps to collect = points. Speed ramps up steadily; near-misses (passing an obstacle in adjacent lane within small distance) give bonus + flash.
Hit obstacle = crash (cart tumbles), game over. Green hills either side, grey sky, fog. Camera behind and above cart, slight sway on lane switch. Track curves gently (offset lanes' x with a sine of distance for visual sway).

## Rules for every prototype
- Intuitive: at most ONE line of on-screen instructions. Player must be acting constantly (no waiting phases).
- Juice that matters: screen shake / pop / particles on key hits, score popups. Instant restart (R or click) after game over, show score + best (localStorage wrapped in try/catch).
- 3D: three.js via <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.160.0/build/three.module.js"}}</script> and <script type="module">. Primitives only (boxes, spheres, cones), flat MeshLambert/Standard colors, one directional + ambient light, fog for depth. Single index.html, < 450 lines.
