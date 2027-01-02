// Keyboard + mouse with per-frame edge detection and pointer lock.
const down = new Set(), pressed = new Set(), released = new Set();
const mouse = { dx: 0, dy: 0, wheel: 0, locked: false };
let canvas = null;

export const Input = {
  mouse,
  init(el) {
    canvas = el;
    addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (['Tab', 'Space', 'ShiftLeft'].includes(e.code)) e.preventDefault();
      down.add(e.code); pressed.add(e.code);
    });
    addEventListener('keyup', (e) => { down.delete(e.code); released.add(e.code); });
    addEventListener('mousedown', (e) => { const c = 'Mouse' + e.button; down.add(c); pressed.add(c); if (e.button === 1) e.preventDefault(); });
    addEventListener('mouseup', (e) => { const c = 'Mouse' + e.button; down.delete(c); released.add(c); });
    addEventListener('mousemove', (e) => { if (mouse.locked) { mouse.dx += e.movementX; mouse.dy += e.movementY; } });
    addEventListener('wheel', (e) => { mouse.wheel += Math.sign(e.deltaY); }, { passive: true });
    addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => { mouse.locked = document.pointerLockElement === canvas; });
    addEventListener('blur', () => down.clear());
  },
  lock() { if (canvas && !mouse.locked) { try { canvas.requestPointerLock?.()?.catch?.(() => {}); } catch (e) {} } },
  unlock() { document.exitPointerLock?.(); },
  down: (c) => down.has(c),
  pressed: (c) => pressed.has(c),
  released: (c) => released.has(c),
  // Test hooks: bots can inject key states.
  press(c) { down.add(c); pressed.add(c); },
  release(c) { down.delete(c); released.add(c); },
  endFrame() { pressed.clear(); released.clear(); mouse.dx = 0; mouse.dy = 0; mouse.wheel = 0; },
  endFrameMouse() { mouse.dx = 0; mouse.dy = 0; }, // frozen frame (hitstop): keep key edges buffered for the next real frame
};
window.Input = Input;
