// Keyboard + mouse input for Wild Haven. Tracks held keys, click targets and
// single-press actions (build keys, eat, cook) so the loop can poll state.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false, clickX: 0, clickY: 0, down: false };

  function keyName(e) {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    return k;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (!e.repeat) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => { keys.clear(); mouse.down = false; });

  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.down = true;
    mouse.clicked = true;
    mouse.clickX = e.clientX - r.left;
    mouse.clickY = e.clientY - r.top;
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });

  return {
    keys,
    mouse,
    held(name) { return keys.has(name); },
    axisX() { return (keys.has('d') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('a') || keys.has('ArrowLeft') ? 1 : 0); },
    axisY() { return (keys.has('s') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('w') || keys.has('ArrowUp') ? 1 : 0); },
    consumePress(name) {
      if (pressed.has(name)) { pressed.delete(name); return true; }
      return false;
    },
    consumeClick() {
      if (mouse.clicked) { mouse.clicked = false; return true; }
      return false;
    },
    endFrame() { pressed.clear(); mouse.clicked = false; },
  };
}
