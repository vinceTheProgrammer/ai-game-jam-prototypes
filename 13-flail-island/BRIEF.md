# Flail Island — seed 'Kutu (island)' + gravity/momentum melee
Top-down 2D. You stand on a small round island raft (move WASD). A spiked iron ball on a chain orbits you, physically simulated: the ball is pulled toward the MOUSE with a spring and has inertia, chain length constraint to you. Damage on contact = ball speed (slow = nothing, fast = crunch).
Enemies paddle up in waves and climb onto the island: grunts (weak), shield-bearers (shield blocks hits from the front — must hit from behind/side, i.e., swing around), heavies (need a very fast hit or get knocked back), archers on boats (shoot arrows; you can deflect arrows with the ball). Any enemy knocked off the island edge into the sea dies instantly (bonus) — knockback proportional to ball speed.
Depth: momentum management, angles, ring-outs, kill-streak multiplier that decays. Your 5 HP. Waves escalate. Score = kills*multiplier.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 450 lines.
