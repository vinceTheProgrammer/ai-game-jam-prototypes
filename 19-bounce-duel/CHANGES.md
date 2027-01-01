# Bounce Duel v2 — deepen the duel (keep one-bolt core, AI, best-of-5)
Playtest: "kind of fun". Add depth that grows from the one-bolt idea; keep controls learnable in seconds.
1. RECALL (right click / E): if your bolt is lying on the floor, it flies back to you in a straight line at high speed. It kills the first duelist it passes through (yes, it can kill the enemy on the way back). A wall in the path stops it and drops it there. This makes boomerang plays and baiting.
2. DASH-DEFLECT: dashing into a flying enemy bolt within the first 0.12s of the dash reflects it (it becomes YOURS, re-aimed toward your mouse, resets its bounces). Give a big "DEFLECT" flash and hit-stop. Dashing at the wrong time still kills you.
3. CHARGE SHOT: hold left click to charge (0 to 0.8s). Quick tap = slow bolt, 1 bounce. Full charge = fast bolt, 4 bounces. The aim line previews only the first bounce; it gets longer with charge. You move at 50% speed while charging.
4. DESTRUCTIBLE COVER: about a third of the pillar blocks are cracked-looking crates that break after 2 bolt hits (the bolt still bounces off on the breaking hit). Debris particles.
5. ROUND MODIFIERS (one per round, shown as a banner for 1s): none / PORTALS (2 linked portal pairs that teleport bolts and duelists, keeping direction) / SHIFTING WALLS (2 wall segments slide back and forth slowly) / DARKNESS (you only see within a radius, though flying bolts glow).
6. KILL CAM: on the killing hit, 0.6s of slow motion (time scale 0.2) with a zoom toward the impact, then the round ends.
7. AI: it uses recall when the player stands between it and its bolt, and attempts deflects at low levels rarely and at high levels more often.
Update the one-line hint: "WASD move · hold/release LMB shoot · RMB recall · Shift dash (dash into bolts to deflect)".
