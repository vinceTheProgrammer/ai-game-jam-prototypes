# Bid War — seed 'Reception of WikiLeaks' (leaked files) + real-time trading/bluff
A dark-web auction house, real time. Each lot is a leaked file shown as a redacted document: some lines visible, revealing hints of its true value (e.g., stamps like TOP SECRET, a dollar figure partially visible). True value hidden until sold. 3 AI bidders (faces as simple shapes) each with a personality (cautious, aggressive, bluffer); they show tells (leaning in / sweating animation) that correlate with how much they know.
Bidding is live: a countdown (3s) resets with each bid; click +100 / +500 buttons or drag a bid slider. Your budget carries over. You can also SELL: once per round you may submit one of your owned files as a lot and watch AIs bid it up — bid on your own lot to pump the price (risk: you win it back and pay the fee).
Depth: reading tells, partial info, bluffing. 10 lots per game; score = net worth. Fast pace: each lot ~10s.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 450 lines.
