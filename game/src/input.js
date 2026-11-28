// Turkey Run — input. Keyboard, mouse and touch all feed the same three
// actions: jump, slide (duck), and start/restart. The game reads these as
// edge-triggered intents: each press queues one action, consumed by the loop.
export function createInput(canvas) {
  const state = {
    jumpQueued: false,
    slideQueued: false,
    startQueued: false,
    jumpHeld: false,
  };

  function queueJump() {
    state.jumpQueued = true;
    state.startQueued = true;
  }
  function queueSlide() {
    state.slideQueued = true;
  }

  const keyHandlers = {
    Space: queueJump,
    ArrowUp: queueJump,
    KeyW: queueJump,
    ArrowDown: queueSlide,
    KeyS: queueSlide,
    Enter: () => { state.startQueued = true; },
  };

  function onKeyDown(event) {
    const handler = keyHandlers[event.code];
    if (!handler) return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      state.jumpHeld = true;
    }
    handler();
  }
  function onKeyUp(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      state.jumpHeld = false;
    }
  }

  // Mouse: click (or tap) jumps; a click while the title or end screen is up
  // starts the run. A quick downward drag slides.
  let dragStartY = null;
  function onPointerDown(event) {
    dragStartY = event.clientY;
  }
  function onPointerUp(event) {
    if (dragStartY !== null && event.clientY - dragStartY > 60) {
      queueSlide();
    } else {
      queueJump();
    }
    dragStartY = null;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    // Read and clear the queued intents for this frame.
    take() {
      const taken = {
        jump: state.jumpQueued,
        slide: state.slideQueued,
        start: state.startQueued,
        jumpHeld: state.jumpHeld,
      };
      state.jumpQueued = false;
      state.slideQueued = false;
      state.startQueued = false;
      return taken;
    },
    detach() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
    },
  };
}
