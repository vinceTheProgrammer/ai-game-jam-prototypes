# Sabotage — seed 'an SOE resistance agent' (WWII sabotage) + stealth-action
Top-down 2D factory at night, procedural layout of rooms, crates, conveyor lines. Goal: plant charges on 3 machines (hold E 1.5s each) then escape to exit before they blow (30s fuse, explosion clears the factory with big boom).
Guards patrol with flashlight cones. Takedown: click on a guard from behind (outside their cone) = silent knockout. Bodies stay; a guard who sees a body raises alarm. You can drag bodies (hold F). Pistol (right-click) kills instantly but is LOUD: guards within a big radius come running.
Alarm mode: guards run to your last known position and shoot; it is survivable by breaking line of sight and hiding; alarm decays after 10s unseen. Depth: choose ghost vs loud, route planning, risk. Score = time + bonus for no alarms; next level more guards.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 450 lines.
