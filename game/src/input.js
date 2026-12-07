// input.js — keyboard + mouse state. No polling of the DOM elsewhere:
// the game reads this one object every frame.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    keys,
    // Movement vector from WASD / arrows, normalised.
    moveX: 0,
    moveY: 0,
    sprint: false,
    // Edge-triggered actions, consumed by the game loop each frame.
    passPressed: false,
    shootPressed: false, // Space released after a charge
    shootHeld: false, // Space currently down
    clickShoot: null, // {x, y} canvas coords of the last mouse click
    restartPressed: false,
    anyKeyPressed: false,
    _shootWasDown: false,
  };

  function refreshMove() {
    let x = 0;
    let y = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) x -= 1;
    if (keys.has('ArrowRight') || keys.has('KeyD')) x += 1;
    if (keys.has('ArrowUp') || keys.has('KeyW')) y -= 1;
    if (keys.has('ArrowDown') || keys.has('KeyS')) y += 1;
    const len = Math.hypot(x, y) || 1;
    input.moveX = x / len;
    input.moveY = y / len;
    input.sprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
    input.shootHeld = keys.has('Space');
    if (input.shootHeld && !input._shootWasDown) input._shootWasDown = true;
    if (!input.shootHeld && input._shootWasDown) {
      input._shootWasDown = false;
      input.shootPressed = true;
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    input.anyKeyPressed = true;
    if (e.code === 'KeyX') input.passPressed = true;
    if (e.code === 'KeyR') input.restartPressed = true;
    refreshMove();
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code);
    refreshMove();
  });
  window.addEventListener('blur', () => {
    keys.clear();
    refreshMove();
  });
  canvas.addEventListener('mousedown', (e) => {
    const r = canvas.getBoundingClientRect();
    input.clickShoot = {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
    input.anyKeyPressed = true;
  });

  // Called at the end of each frame: edge triggers fire exactly once.
  input.endFrame = () => {
    input.passPressed = false;
    input.shootPressed = false;
    input.clickShoot = null;
    input.restartPressed = false;
    input.anyKeyPressed = false;
  };
  return input;
}
