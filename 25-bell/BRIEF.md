# Bell (3D, first-person) — seed 'Bell Records' + 'St. Cronan's Church'
MECHANIC: sound freezes time. You carry a handbell. Click to ring it: everything inside the ring radius FREEZES for as long as the tone lasts (the tone decays visibly as an expanding, fading ring on the ground and audibly as a WebAudio bell with a long decay). Hold click longer before releasing = louder ring: bigger radius and longer freeze, BUT creatures outside the radius hear it and come toward you. 1.5s cooldown.
Foggy night town of box houses, narrow streets. Hollow creatures (tall dark capsules with pale faces) hunt you; touch = death. Frozen creatures can be walked past, and frozen falling debris can be used as stepping stones (the ring also freezes projectiles and falling objects).
Stages: 1 a single creature in an alley, 2 a group (quiet rings vs loud), 3 falling debris and frozen platforms, 4 creatures that are deaf (must be avoided by sight), 5 FINALE: climb the church tower while the whole town chases you. Ring the great bell at the top: a huge ring freezes everything and dawn comes. Ending screen.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, flat Lambert/Standard colors, fog. Single index.html, < 600 lines.
- First person: click to requestPointerLock, mouse look, WASD. Show a "click to play" overlay when not locked, and pause then.
