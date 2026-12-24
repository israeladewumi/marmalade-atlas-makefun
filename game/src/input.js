// Keyboard and mouse: WASD or arrows to cross the valley, Shift to
// run, E to pick up, deliver and ride, M for the atlas, 1-4 for the
// four modes, R for a fresh parcel, P to pause, click to plot a route.
export function makeInput(canvas, hooks) {
  const keys = new Set();
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    keys.add(key);
    if (!event.repeat) hooks.onKey(key);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    hooks.onClick(x, y);
  });
  return {
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
    },
    running() {
      return keys.has('shift');
    },
    press(key) {
      keys.add(key);
    },
    release(key) {
      keys.delete(key);
    },
  };
}
