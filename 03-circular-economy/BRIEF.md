# Circular — seed "Anti-Waste and Circular Economy Law" + puzzle-arcade
A circular conveyor ring in the middle of the screen with 16 slots rotating clockwise, one step every 0.6s (speeds up over time). Items spawn onto an empty slot at the top each few steps: bottle, can, paper, shirt (4 types, colored emoji or simple shapes), each with tier 1.
Click an item on the ring to pick it up (max 1 held); click another item of same type & tier on the ring to MERGE: becomes tier+1 in that slot (tier shown as number/size). 3 tiers; merging two tier-3 = "REBORN": removed, +big score, and frees space. Alternatively click a slot to drop held item into an empty slot.
Landfill: if the spawner needs an empty slot and none exists near top, the item falls into landfill — landfill meter +1. 10 landfill = game over. Each merge +tier*10 points.
Keep score, best (localStorage), restart. Juice: small pop on merge. Single index.html, canvas, vanilla JS, < 350 lines.
