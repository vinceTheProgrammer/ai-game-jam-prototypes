# Frequency — seed '1150 AM'
MECHANIC: tune reality. A continuous radio dial (mouse wheel or Q/E, 0-100) sets your frequency. Every object in the world has its own frequency; its SOLIDITY depends on how close its frequency is to yours: within 5 = fully solid, 5-20 = semi-solid (transparent, bouncy, slows you), over 20 = a ghost you pass through. This applies to platforms, walls AND enemies (out-of-tune enemies can't hurt you, and you can't hurt them).
2D side-view platformer: A/D move, W/Space jump. Objects are tinted by frequency (hue = frequency), and the dial at the bottom shows hue. Enemies slowly drift in frequency, and some jam (drag your dial toward theirs when near).
Stages: 1 retune to cross a gap (platform at 30, wall at 70), 2 tune mid-jump to pass through walls and land on platforms, 3 enemies (tune away to dodge, tune in to stomp), 4 drifting platforms, 5 FINALE: a broadcast tower climb where the tower's frequency sweeps and a jammer boss chases. Ending: 'signal clear'.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 550 lines.
