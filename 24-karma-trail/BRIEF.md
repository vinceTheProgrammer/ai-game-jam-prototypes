# Karma Trail — seed 'Karma Police'
MECHANIC: your own past path is your weapon. Exactly 2 seconds after you pass a point, your 'karma shadow' (a red ghost replaying your path with a 2s delay) passes it too. The shadow destroys enemies it touches. You are defenseless yourself.
Top-down 2D arena, WASD move, SHIFT short dash (the shadow also dashes later). So you lure enemies onto the path you walked, then step aside, and the past catches them. Draw your recent 2s path as a faint line so the player can read where the shadow will go.
Enemies: chasers (follow you, so they naturally walk into your trail), turrets (stationary, shoot. Walk a loop around them), splitters, a 'prophet' that predicts and avoids your trail.
Stages: 1 chasers only, 2 turrets, 3 shadow delay grows to 3s, 4 two shadows (2s and 4s), 5 FINALE boss: a huge serpent you must circle so your shadow cuts its segments. Ending screen.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 550 lines.
