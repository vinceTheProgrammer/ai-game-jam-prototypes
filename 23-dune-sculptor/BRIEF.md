# Dune Sculptor (3D) — seed 'Braunton Burrows' (a dune system)
MECHANIC: indirect control by shaping terrain. You are the WIND, not the traveler.
3D heightfield desert (about 64x64 grid mesh, vertex heights updated live). A pilgrim walks automatically toward the next shrine, always walking downhill-biased along the easiest slope (simple: it steps to the lowest-cost neighbor cell toward the goal and can't climb steep slopes). Hold left mouse and drag across the sand: wind blows in the drag direction, lifting sand from under the cursor and depositing it downwind (move height along the drag vector, smoothing). Right mouse = gust that blows sand away more strongly (dig).
Hazards: scorpions that roam. Bury one under sand (height over it increases by a threshold) to kill it. Quicksand pits must be filled. Buried ruins: uncovering a stone (dig) reveals shortcuts or bridges. Camera angled top-down, slowly following the pilgrim.
Stages: 1 fill a gap, 2 build a ramp up a cliff, 3 bury scorpions, 4 sandstorm (wind also blows by itself, erasing your work), 5 FINALE: excavate a buried temple door while protecting the pilgrim. Ending: the temple opens with light.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, flat Lambert/Standard colors, fog. Single index.html, < 600 lines.
