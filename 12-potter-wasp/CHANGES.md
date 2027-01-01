# Potter Wasp v2 — controls fix only (keep everything else)
Playtest: A/D felt inverted; drag-to-look is awkward (browser sometimes handles the drag); dash-sting on the same button as look is confusing.
1. Pointer lock: click the canvas to requestPointerLock; while locked, raw mouse movement turns the camera (yaw, and pitch clamped ±60°) with no button held. Show a "click to play" overlay when not locked; pause the sim when unlocked. Call preventDefault on mousedown/contextmenu/dragstart, and set user-select:none on the page so the browser never takes the drag.
2. Movement relative to camera: W forward, S back, A strafes LEFT, D strafes RIGHT on screen (verify the sign using camera right = forward x up; fix the inversion). SPACE up, SHIFT down.
3. Left click = dash-sting along the camera's look direction (including pitch, so you can dive at the abdomen). Right click = short dodge-dash sideways in the current A/D direction (or backward if none) with 0.3s invulnerability, 1.2s cooldown.
4. Crosshair at screen center that turns red when the dash would hit the weak spot or a strand (raycast the dash distance).
5. Update the one instruction line to the new controls.
