// Gobble Dash — keyboard and mouse input. One job: turn presses into game intents.
export function createInput(canvas, handlers) {
  const keys = new Set();
  const pressed = new Set();

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    pressed.add(event.code);
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') handlers.jump();
    if (event.code === 'ArrowDown' || event.code === 'KeyS') handlers.slide();
    if (event.code === 'KeyH') handlers.hide();
    if (event.code === 'Enter' || event.code === 'KeyR') handlers.confirm();
    if (event.code === 'KeyM') handlers.mute();
    if (event.code === 'KeyP') handlers.pause();
  }

  function onKeyUp(event) { keys.delete(event.code); }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 1280;
    const y = (event.clientY - rect.top) / rect.height * 720;
    handlers.click(x, y);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    isDown(code) { return keys.has(code); },
    consume(code) { const had = pressed.has(code); pressed.delete(code); return had; },
    endFrame() { pressed.clear(); },
  };
}
