# Low Signal (3D, first-person shooter) — seed 'Compiled Wireless Markup Language' (old WAP phone web)
Render the scene to a tiny render target (160x100) upscaled with image-rendering: pixelated, tinted like an old green monochrome phone LCD (postprocess via a simple shader or just green palette materials + low res). Arena: a walled courtyard of box buildings and 4 radio masts.
You shoot (click, hitscan, small recoil kick + muzzle flash). Enemies = jittery glitch creatures that rush you (melee) and some that fire slow projectiles.
Depth/twist: SIGNAL. Each mast is either yours or theirs. Standing near a mast for 3s captures it. Your signal strength = masts owned: at low signal the screen resolution drops further (80x50) and static noise overlays; at full signal it is crisp (320x200) and your gun fires faster. Enemies try to recapture masts. So you balance holding ground vs fighting. 100 HP, health drops from killed enemies. Score = kills + time holding all 4.

## Rules for every prototype
- Easy entry: at most ONE line of on-screen instructions; controls obvious within seconds. Depth comes from the systems (risk/reward, positioning, combos), not from rules text.
- Player acts constantly; no waiting, no upkeep chores. Precision targets must be readable and generous.
- Juice: hit-stop (40-60ms freeze on big hits), screen shake, particles, damage numbers/popups, punchy WebAudio blips. Instant restart (R / click) with score + best (localStorage in try/catch).
- rAF loop scheduled first, dt clamped, per-frame try/catch.
- 3D: <script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.185.0/build/three.module.js"}}</script> + <script type="module">. Primitives only, MeshLambert/Standard flat colors, directional+ambient light, fog. Single index.html, < 500 lines.
- First person: click canvas to requestPointerLock, mouse look (yaw/pitch clamp), WASD move. Show "click to play" overlay when not locked.
