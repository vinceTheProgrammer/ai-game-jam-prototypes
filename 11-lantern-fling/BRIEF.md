# Lantern Fling — seed "Qicun" (a village) + drag/fling
Night village, side view: rows of houses at different heights on a hillside (one screen). Each house has a window that is DARK or LIT; lit windows slowly dim (visible light meter per house, ~10s) and go dark.
You hold a lantern launcher at bottom center: drag back and release to fling a glowing paper lantern (slingshot, trajectory preview). A lantern hitting a house relights it fully; lanterns that fly up without hitting keep drifting up and become stars (cosmetic). A relit house also tops up its immediate neighbors by 30% (chain reactions when you hit dense clusters = satisfying).
Moths/bats fly around and knock lanterns out of the air. Score = seconds survived; every 20s more houses appear and dimming speeds up. Game over when 5 houses are dark at once. Lanterns are unlimited but launcher reload is 0.4s.

## Rules for every prototype
- Intuitive: at most ONE line of on-screen instructions. Player must be acting constantly (no waiting phases).
- Juice that matters: screen shake / pop / particles on key hits, score popups. Instant restart (R or click) after game over, show score + best (localStorage wrapped in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 400 lines. Sound optional via tiny WebAudio blips.
