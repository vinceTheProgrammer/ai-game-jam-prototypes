# Swing Vote — seed '1920 New South Wales state election'
MECHANIC: real-time social contagion. Opinions spread person to person, and you seed cascades.
Top-down 2D town square crowd (60-150 people as dots that wander in small groups). Each person has an opinion from -1 (red, rival) to +1 (blue, you). You walk (WASD); people within your radius slowly shift toward +1. People also influence their nearest neighbors each second (weighted by how strongly they hold their view), so converting a group's 'influencer' (bigger dot, more connections, shown with thin lines to its followers) cascades. Rival canvassers (AI) walk around converting to red. Body-block them, or click to hand a pamphlet: a thrown projectile that gives a burst of conversion where it lands (3 pamphlets, regenerating).
Stages: 1 a small village, 2 influencers, 3 a rival canvasser, 4 a rally (a stage where the rival speaks, with a huge red radius. Keep the crowd away or interrupt it), 5 FINALE: election day, the city across 3 districts, 90s. Ending: vote count with a swingometer animation.

## Rules for every prototype
- This prototype demonstrates ONE original core mechanic that could carry a full game. Structure it as a mini campaign with a clear BEGINNING and END: title card, then 4-5 short stages (each 30-90s) that each introduce one twist on the mechanic, then a FINALE stage that tests everything, then an ending screen (with total time and score). Stage transitions show the stage name for 1.5s. Death restarts the current stage (instantly), not the whole campaign.
- Easy entry: at most ONE line of instructions on screen; stage 1 teaches the mechanic by its layout alone.
- Real-time and active, no upkeep chores. Precision must be readable and fair.
- Juice: hit-stop on big moments, screen shake, particles, WebAudio blips.
- rAF loop scheduled first, dt clamped, per-frame try/catch. Best time in localStorage (in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 550 lines.
