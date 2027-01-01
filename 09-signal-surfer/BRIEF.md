# Signal Surfer — seed "KMDR" (radio station) + rhythm
A radio waveform scrolls right-to-left across the screen, generated procedurally on a beat grid (BPM 100 rising to 140). The wave's peaks land exactly on beats, and a WebAudio synth plays a simple beat (kick + hat + bass note per peak) so the music and the wave match.
The player's dot sits at a fixed x (left third); mouse Y (or W/S) moves it vertically. Staying on the line = signal strong (dot glows, score ticks up, multiplier builds). Hitting the peak exactly when it passes the dot on a beat = "PERFECT" burst, bigger points. Drifting off the line = static noise (visual grain + noise sound), signal meter drains; meter empty = game over.
Wave gets spikier and faster over time, occasional "station change" where the wave jumps to a new offset (telegraphed 1 beat ahead).

## Rules for every prototype
- Intuitive: at most ONE line of on-screen instructions. Player must be acting constantly (no waiting phases).
- Juice that matters: screen shake / pop / particles on key hits, score popups. Instant restart (R or click) after game over, show score + best (localStorage wrapped in try/catch).
- Single index.html, vanilla JS + canvas 2D, no libs/assets, < 400 lines. Sound optional via tiny WebAudio blips.
