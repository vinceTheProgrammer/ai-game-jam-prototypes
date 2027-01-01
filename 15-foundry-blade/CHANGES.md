# Foundry Blade v2 — controller + readable attack cues + polish (keep core parry/slash loop)
Playtest: looks promising. Wants more agency and free movement, and clear cues for WHO attacks and WHEN, including from behind. Cues should be readable through animation, not babyish.

## Controller
- Separate looking from guarding. Mouse moves the camera freely (pointer lock). Hold RIGHT mouse = GUARD STANCE: the camera soft-locks onto the enemy nearest the crosshair (smooth turn toward it; scroll wheel or Q/E switches target), and mouse movement now drives a small on-screen guard reticle that snaps to one of 4 directions (up/down/left/right) with a generous deadzone. The blade model tilts to match. Release RMB to look freely again. Left click slashes in the current guard direction (in free-look mode, slash direction = last guard direction).
- Movement feel: acceleration and deceleration (not instant), SHIFT sprint (no guard while sprinting), SPACE jump with gravity (can slash mid-air for a downward heavy slash that counts as a guard-break), C or double-tap A/D = dodge-dash (0.25s, i-frames, 0.8s cooldown, FOV kick).
- Camera life: head bob while walking/sprinting, roll tilt (±3°) when strafing, landing dip on jump landing, small blade sway lagging behind camera rotation, screen shake on hits taken/parries.

## Attack cues (who + when + order)
- Attack token system: at most ONE enemy winds up at a time (two later in the wave, staggered ≥0.4s apart). Others circle at a distance and shuffle, facing you.
- NEXT-UP enemy (holds the next token): its eye visor glows brighter and it steps forward into striking range ~1s before its wind-up. So you can always see who is next.
- Wind-up animation (the WHEN): over 0.7s the arm raises into the attack direction on a clear easing curve, with a glowing trail that brightens. A rising-pitch whine (WebAudio oscillator through a StereoPanner panned to the enemy's side) peaks at impact. In the final 0.15s (perfect parry window) the blade edge flashes white.
- Off-screen and behind: draw an arc indicator at the screen edge pointing toward any enemy that is next-up or winding up outside the view. Color goes from dim orange to bright red as impact nears; it pulses on the beat of the whine.

## Polish
- Parry: hit-stop 60ms, spark burst, metallic clang, enemy staggers backward (visible stumble). Slash hits: parts fly off (box limbs detach with physics-lite), damage numbers.
- Taking a hit: red vignette flash plus camera knock in the hit direction.
- Keep the one-line instruction hint, updated: "RMB guard · mouse sets guard direction · LMB slash · Space jump · C dodge".
