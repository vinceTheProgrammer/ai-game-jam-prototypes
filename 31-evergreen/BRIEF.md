# Evergreen (3D, third-person) — seed 'Evergreen Cemetery'
MECHANIC: growth platforming. You throw seeds that grow into the platforms you climb, and trees age and die.
Third-person 3D (camera behind, mouse look with pointer lock, WASD move, Space jump). Click = throw a seed along the camera aim (arc). Where it lands on a surface it sprouts: over 3s it grows into a tree, or into a vine if it landed on a wall (vines are climbable: walk into them to climb). Trees grow branches you can jump on and keep growing taller for 10s. Then they age: leaves fall, and after 25s they turn grey and crumble into a gravestone. Limited seeds; collect more from fruits on old trees before they die.
Vertical world: a tall cliff or tower climb with floating islands. Thorns kill. Crows steal seeds mid-air.
Stages: 1 grow a tree to reach a ledge, 2 vines on walls, 3 aging timing (race up before it crumbles), 4 crows and wind, 5 FINALE: climb a giant dead tree to plant the last seed at the summit; the world turns green. Ending screen.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, flat Lambert/Standard colors, fog. Single index.html, < 600 lines.
- Pointer lock: click to requestPointerLock, mouse turns the camera. Show a "click to play" overlay when not locked, and pause then.
