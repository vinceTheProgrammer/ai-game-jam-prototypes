# Bleed — seed 'Ponceau' (a red dye)
MECHANIC: you ARE a drop of red dye in clear water. Staining = conversion, and your size = your life and ammo.
Top-down 2D. Move the blob with the mouse (it follows with fluid lag; WASD also works). Anything you touch gets stained red over 0.5s of contact: stained creatures become your allies and attack unstained ones, stained switches activate, stained currents carry you. Every stain costs blob size. Shrink to 0 = death. Regrow by absorbing loose pigment motes or by merging with stained allies (absorbing them back).
Enemies: white 'bleach' cells that un-stain things and dissolve you on contact. Clear-water currents (drawn as flowing lines) push you.
Stages: 1 tiny fish (stain to lead them), 2 switches and gates, 3 bleach hunters (use your stained army), 4 currents maze, 5 FINALE: a giant white jellyfish. Stain its 4 nodes while your army distracts it. Ending: the whole tank turns red.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 550 lines.
