# Route 548 — turn-based road-laying on Jupiter's wind bands
Seed: random Wikipedia ("List of highways numbered 548", a Jupiter-atmosphere scientist) + random mechanic "turn-based".

## Core loop
- Grid 9 cols x 7 rows. Each ROW is an atmospheric band with a wind value (-2..+2, 0 allowed, assigned at random per game; at least 4 rows nonzero). Rows wrap horizontally.
- Floating stations sit on tiles (colored: red/blue/green/yellow). They ride the band like everything else.
- Each turn: player has a hand of 3 road tiles (straight, curve, T, cross — random; can rotate with R / right-click). Place ONE on an empty cell (click). Then "WIND" phase: every row shifts by its wind value (tiles + stations move together, wrapping). Then draw back to 3.
- Roads connect only across vertical neighbors if the edges line up AFTER shifts — so wind breaks and forms links. This is the whole fun: plan around the shear.
- Scoring: whenever a connected road path links two stations of the SAME color, they DELIVER: +points (path length x 10), both stations and the path's road tiles vanish (clears space), then 2 new random stations spawn on empty cells.
- Storm: a 2x2 "red spot" drifts with its row; any road under it at wind phase is destroyed. (Keep simple.)
- Lose: 30 turns total (turn counter) — aim for high score. Also lose if no empty cells. Show best score via localStorage.
- Preview: hovering shows where the placed tile will be AFTER this turn's wind (ghost outline) — key for readability.

## Tech
Single index.html, vanilla JS + canvas, no libs, no assets. Draw roads as thick lines on dark bands with band colors in beige/orange/brown stripes. Arrows at row ends show wind direction/strength. Keyboard: R rotate, 1-3 pick tile. Short animations (150ms slide) for wind shift. Restart button. Tiny on-screen how-to (3 lines).
Keep code < ~500 lines. Gameplay over polish.
