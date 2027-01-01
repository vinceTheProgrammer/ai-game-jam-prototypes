# Quiet Zone — seed "Yebes Observatory RT40m" (radio telescope) + tower-defense-ish
A radio telescope dish on the right side collects a SIGNAL bar (science points) each second. Interference blobs (phones, drones, microwaves — colored shapes) travel along a winding path from left toward the dish. Each that arrives wipes 20% of the signal collected this wave.
Place towers on grid cells off-path (costs credits): Absorber (slows), Jammer-catcher (damage), Faraday cage (blocks one blob fully then breaks).
TWIST: every tower emits its own noise (Jammer 3, Absorber 1, Cage 0) shown as a radius. Towers within the dish's "quiet radius" (big circle around dish) reduce signal gain rate by their noise. So placing strong towers near the dish hurts you; you must defend far out. Credits earned per blob killed.
10 waves, increasing. Score = total signal. Start wave button, click to place, select tower with 1/2/3, right-click to sell. Single index.html, canvas, vanilla JS, < 450 lines.
