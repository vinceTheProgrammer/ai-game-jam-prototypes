# Murex — seed "Favartia parthi" (a predatory sea snail) + stealth
Top-down seabed, 900x600. You are a slow snail (WASD/arrows, speed 60px/s). Goal: eat all clams (5-8 per level): stand on a clam and hold SPACE for 2s to drill it (progress ring); moving cancels.
Predators: 2-4 crabs patrol waypoint loops with a vision cone (60°, 160px, drawn translucent). If you're in a cone and not hidden → detection meter fills (1s); full = caught, restart level. Seaweed patches: inside = hidden. Drilling makes noise: crabs within 200px turn toward you slowly.
Your snail leaves a faint slime trail that fades over 4s; a crab that crosses a fresh trail switches to following it (so your path matters).
Levels: level n has more crabs/clams; procedural placement. Show level, clams left. Single index.html, canvas, vanilla JS, < 400 lines.
