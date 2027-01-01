# Shadow Self — seed 'In a Dim Light'
MECHANIC: one light, two bodies. You carry a lantern; the shadow it casts is a second character living on the back wall.
2D side view, a deep room with a back wall. WASD moves the girl on the floor. The mouse position sets where she holds the lantern (within arm's reach). Her shadow is projected on the back wall: shadow position = girl position extended away from the lantern (the shadow moves opposite to the lantern offset and scales with distance, so a low lantern gives a tall, far shadow). The shadow collides with SHADOW geometry (shapes drawn on the back wall) and can stand on it, push shadow objects and kill shadow creatures by overlapping them. The girl collides with real geometry only.
Puzzles and action together: shadow creatures on the wall hunt the girl's shadow (if touched, the girl takes damage). Real objects cast shadows too: moving a crate changes shadow platforms.
Stages: 1 move shadow onto a ledge to flip a switch, 2 shadow creatures, 3 real crates cast shadow bridges, 4 two lanterns (shadow splits in two), 5 FINALE: a shadow beast; make your shadow huge to crush it. Ending: sunrise floods the room and the shadow waves goodbye.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 550 lines.
