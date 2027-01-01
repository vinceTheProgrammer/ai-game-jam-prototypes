# Bounce Duel — seed 'radio wave propagation research' + dueling
2D top-down arena with walls and pillar blocks. 1v1 vs AI. Each duelist has ONE bolt. Click = fire toward mouse. The bolt ricochets off walls up to 3 times (show a short dotted aim line with the first bounce). It kills anyone it hits (including yourself after first bounce!). After it stops (3 bounces or hits nothing for 2s) it lies on the floor; walk over it to pick it up. Player WASD, SHIFT = short dash (1.5s cooldown).
Depth: bank shots around pillars, baiting the enemy's shot, then rushing for their dropped bolt to disarm them. AI: moves to cover, aims direct or 1-bounce shots, goes for dropped bolts. Best of 5 rounds, arena layout randomized each round (symmetric). Score streak vs AI; AI gets sharper each match.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 450 lines.
