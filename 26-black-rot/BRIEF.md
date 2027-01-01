# Black Rot — seed 'Xanthomonas campestris' (a cabbage black-rot bacterium)
MECHANIC: you are the infection growing through a plant's vein network. Play the villain.
2D. A leaf is drawn as a branching vein graph (procedural tree of line segments with thickness). Your infection front is a glowing dark tip that advances along veins toward the mouse (at each fork it takes the branch closest to the mouse direction). Speed scales with vein thickness. Behind you the infected veins turn black with V-shaped lesions spreading outward (visual).
Immune response: yellow cells travel along veins toward your tip; contact kills your tip (respawn from the nearest infected junction, losing the rest). Cell walls: the plant seals a junction after you hover near it too long (watch it closing). Click = SPLIT: spawn a second tip at the current fork (max 3 tips, each steered by the mouse; you choose which is active with 1-3 or by clicking near it). Nutrient nodes give an extra tip.
Stages: 1 single leaf, 2 immune cells, 3 sealing walls, 4 the stem (long chase), 5 FINALE: the heart of the cabbage, infect 5 core nodes within a time limit. Ending: the cabbage blackens.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 550 lines.
