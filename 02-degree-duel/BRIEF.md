# Degree Duel — seed "Biregular graph" + turn-based
Hotseat 2-player OR vs simple AI (toggle, default AI). Board: ~14 nodes, two kinds: circles (degree target 2) and squares (degree target 3), random positions, nodes placed so it's solvable-ish. Candidate edges only between a circle and a square within a distance limit, pre-drawn as faint lines.
Turn: claim one faint edge (click it). It turns your color. An edge is illegal if it crosses an already-claimed edge or if either endpoint is already at its target degree.
When a node reaches exactly its target degree, the player who completed it scores it (node fills their color): circle=1pt, square=2pt. Completing a node grants an EXTRA TURN (chain combos = the fun).
Game ends when no legal edge remains. Highest score wins. AI: greedy — pick edge that completes most points, else avoid leaving a node at target-1 (giving opponent a completion), else random.
Show legal edges on hover highlight, scores, whose turn, restart. Single index.html, canvas, vanilla JS, < 400 lines.
