# Barricade — seed 'Northern Pictures' (a film production company) — horror set where the monsters are real + building-under-fire
Top-down 2D: a cabin film set with 3 doors and 4 windows. Monsters come from the dark toward openings and batter them. Drag furniture pieces (couch, table, shelf, fridge — different sizes/HP, rotate with right-click) to block openings; battered furniture cracks and breaks. You also have a shotgun (click to fire toward mouse, spread, knockback, 2 shells then reload 1s) — shoot monsters through gaps.
Depth: furniture tetris under pressure, choosing what to sacrifice, pushing furniture deliberately into monsters (crush). Lights: a lamp you can carry; monsters avoid light, lamp placement creates safe sides. Waves each night get bigger; survive until dawn (60s). Night counter = score.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 450 lines.
