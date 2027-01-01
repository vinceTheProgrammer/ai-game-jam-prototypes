# Pukara (3D) — seed 'Jach'a Pukara' (an Andean hilltop fortress)
MECHANIC: your defeated enemies become the stones of your fortress.
Angled top-down 3D. You are a warrior with a stone club (WASD move, left click swing in a short arc, knocks enemies back). Defeated enemies petrify into stone blocks (a 1x1 cube). Walk over a block to carry it (carrying one slows you). Left click while carrying = place it on the grid cell in front of you (placement preview), stacking up to 3 high. Enemies pathfind on the grid (BFS) around walls toward your shrine and can climb 1-high blocks but not 2-high ones. Giant enemies smash walls.
Stages: 1 learn: kill and place to block a path, 2 a funnel (channel enemies into a chokepoint), 3 archers (walls block arrows), 4 giants (drop blocks on them from a high wall: placing a block onto an enemy crushes it), 5 FINALE: night siege of the summit for 90s with all types. Ending: the pukara stands at dawn. Score = blocks used + time.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, flat Lambert/Standard colors, fog. Single index.html, < 600 lines.
