# Hurdle Hurl — seed "1987 UK Athletics Championships" + grab/throw
Side-scrolling running track, 4 horizontal lanes. Your runner (lane 1, highlighted) auto-runs and auto-jumps hurdles in its lane ONLY if you time nothing — simpler: your runner jumps hurdles automatically, but trips on anything else (shoes, water bottles) thrown by crowd.
Core action: hurdles and junk appear in all lanes. Click-drag (grab) any item and throw it (release velocity) — drop junk into RIVAL lanes to trip rivals (they stumble and fall behind), and grab junk out of YOUR lane before your runner reaches it. Thrown items arc and land where released (simple physics).
Race = 30s sprint with positions shown as a progress bar at top; finishing 1st = next race with faster rivals and more junk. Trip = lose 1s. Show place (1st-4th) live.

## Rules for every prototype
- Intuitive: at most ONE line of on-screen instructions. Player must be acting constantly (no waiting phases).
- Juice that matters: screen shake / pop / particles on key hits, score popups. Instant restart (R or click) after game over, show score + best (localStorage wrapped in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 400 lines. Sound optional via tiny WebAudio blips.
