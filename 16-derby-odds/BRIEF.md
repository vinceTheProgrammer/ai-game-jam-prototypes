# Derby Odds (3D vehicle combat) — seed '2022 California Proposition 27' (sports betting)
3D top-down-angled arena, 6 boxy cars. WASD drive (arcade physics: accel, drift on turns), SPACE boost (meter). Ramming: damage dealt = relative speed along impact normal; being hit on your side doors hurts 2x, your front bumper is armored. Cars smoke then explode at 0 HP (explosion pushes nearby cars).
Betting twist: a live odds board shows each car's odds (favorite to longshot) updating by HP/kills. You are always in; your payout multiplier for each kill = victim's odds (taking out the favorite pays big). Crowd goes wild on big-odds kills (popup). AI cars target each other too (they also target the leader), so you can let rivals fight and snipe weakened favorites.
Round ends when one car remains; score accumulates over rounds; dying ends the run.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, MeshLambert/Standard flat colors, directional+ambient light, fog. Single index.html, < 500 lines.
