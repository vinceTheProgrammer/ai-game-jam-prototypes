# Oak Fling — seed "White Oak Township" + drag/fling
Side view, rolling hills (generated sine terrain, wider than screen is NOT needed — one screen 960x540). Player is a big oak on the left. Drag back from the oak and release to fling an acorn (slingshot, trajectory preview dots). Acorns bounce a bit on terrain and stop.
Where an acorn stops on grass it becomes a sapling; saplings grow into oaks after 12s (grow animation). Each grown oak becomes a new fling origin (click an oak to select it) and adds +1 acorn per 5s to your ammo pool (ammo shown).
Squirrels spawn from the right edge, run toward the nearest sapling and dig it up (2s). Fling an acorn directly at a squirrel to bonk it away. Wind changes every 15s (arrow at top) affecting flight.
Goal: cover the whole hill — 8 fully grown oaks spread across the width wins; timer counts up (speedrun). 0 ammo and no oaks growing = lose. Single index.html, canvas, vanilla JS, < 400 lines.
