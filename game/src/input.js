// Ember Clash — keyboard and mouse input.
// P1: A/D move, W jump, S block, F jab, G kick, H heavy, T special.
// P2: arrows move/jump/block, , jab, . kick, / heavy, M special.
// Mouse: title and end-screen buttons, and during a fight a click on a
// fighter's half of the stage throws that fighter's jab.

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', kick: 'KeyG', heavy: 'KeyH', special: 'KeyT',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', kick: 'Period', heavy: 'Slash', special: 'KeyM',
};

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let clicks = [];
  let lastClick = null;

  // A held key is a direction; a pressed key is an attack edge, consumed
  // once per tick by whoever reads it.
  function onKeyDown(e) {
    if (e.repeat) return;
    const gameKeys = [...Object.values(P1_KEYS), ...Object.values(P2_KEYS), 'Enter', 'Space', 'KeyR', 'KeyC'];
    if (gameKeys.includes(e.code)) e.preventDefault();
    held.add(e.code);
    pressed.add(e.code);
  }
  function onKeyUp(e) {
    held.delete(e.code);
  }
  function onClick(e) {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 960;
    const y = ((e.clientY - rect.top) / rect.height) * 540;
    lastClick = { x, y, at: performance.now() };
    clicks.push(lastClick);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onClick);

  function intentFor(keys) {
    const left = held.has(keys.left);
    const right = held.has(keys.right);
    return {
      move: (right ? 1 : 0) - (left ? 1 : 0),
      jump: pressed.has(keys.jump),
      block: held.has(keys.block),
      jab: pressed.has(keys.jab),
      kick: pressed.has(keys.kick),
      heavy: pressed.has(keys.heavy),
      special: pressed.has(keys.special),
      any: pressed.size > 0 || held.size > 0,
    };
  }

  return {
    /** Read both players' intents for this tick, then clear the edges. */
    read() {
      const p1 = intentFor(P1_KEYS);
      const p2 = intentFor(P2_KEYS);
      // A mouse click on a fighter's half throws that fighter's jab.
      for (const c of clicks) {
        if (c.x < 480) p1.jab = true;
        else p2.jab = true;
      }
      clicks = [];
      pressed.clear();
      return { p1, p2 };
    },
    /** True once when Enter, Space or R is pressed; used by menus. */
    confirmPressed() {
      return pressed.has('Enter') || pressed.has('Space');
    },
    rematchPressed() {
      return pressed.has('KeyR');
    },
    controlsPressed() {
      return pressed.has('KeyC');
    },
    /** The most recent click (stage coords), or null. Only clicks from the last 2 seconds count, so a click mid-fight cannot rematch later. Consumed on read. */
    takeClick() {
      const c = lastClick;
      lastClick = null;
      if (c && performance.now() - c.at < 2000) return c;
      return null;
    },
    /** Was any key pressed since the last read? */
    anyPressed() {
      return pressed.size > 0;
    },
    clearEdges() {
      pressed.clear();
      clicks = [];
    },
  };
}
