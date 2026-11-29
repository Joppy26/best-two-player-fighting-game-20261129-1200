// Ember Clash — the entry point: the loop, the screens, the wiring.
// A fixed 60Hz step drives the match; rendering follows the browser's
// frames. `?shot=title|fight|clash|ko` stages one frozen frame of a real
// game for screenshots instead of playing it live.

import { PHASE } from './config.js';
import { createMatch, rematch, startMatch, stepMatch } from './combat.js';
import { createInput } from './input.js';
import { drawFrame, drawTitle, rematchButtonAt, titleButtonAt } from './render.js';
import { stageShot } from './shots.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

const match = createMatch(20261129);
let showControls = false;
let frozenTime = 0;

resize();
if (shotName) {
  const screen = stageShot(shotName, match);
  frozenTime = 4.2; // a fixed moment, so the frame never varies
  if (screen === 'title') drawTitle(ctx, match, frozenTime, false);
  else drawFrame(ctx, match, frozenTime);
} else {
  window.addEventListener('resize', resize);
  requestAnimationFrame(loop);
}

function resize() {
  const scale = Math.min(window.innerWidth / 960, window.innerHeight / 540);
  canvas.width = Math.round(960 * scale * window.devicePixelRatio);
  canvas.height = Math.round(540 * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(960 * scale)}px`;
  canvas.style.height = `${Math.round(540 * scale)}px`;
  ctx.setTransform(canvas.width / 960, 0, 0, canvas.height / 540, 0, 0);
}

let last = performance.now();
let acc = 0;

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(100, now - last);
  last = now;
  acc += dt;
  const time = now / 1000;
  while (acc >= 1000 / 60) {
    acc -= 1000 / 60;
    tick();
  }
  if (match.phase === PHASE.title) drawTitle(ctx, match, time, showControls);
  else drawFrame(ctx, match, time);
}

function tick() {
  // Snapshot the menu keys first: read() below clears the pressed edges.
  const confirm = input.confirmPressed();
  const rematchKey = input.rematchPressed();
  const controlsKey = input.controlsPressed();
  const intents = input.read();
  ensureAudio();

  if (match.phase === PHASE.title) {
    if (controlsKey) {
      showControls = !showControls;
      sfx.click();
    }
    const click = input.takeClick();
    if (click) {
      const btn = titleButtonAt(click.x, click.y);
      if (btn === 'start') {
        sfx.click();
        startMatch(match);
      } else if (btn === 'controls') {
        showControls = !showControls;
        sfx.click();
      }
    } else if (confirm) {
      sfx.click();
      startMatch(match);
    }
    return;
  }

  if (match.phase === PHASE.matchEnd) {
    const click = input.takeClick();
    if (rematchKey || confirm || (click && rematchButtonAt(click.x, click.y))) {
      sfx.click();
      rematch(match);
    }
    return;
  }

  const events = stepMatch(match, intents);
  for (const e of events) {
    if (e.type === 'swing') sfx.swing();
    else if (e.type === 'hit') sfx.hit(e.strength);
    else if (e.type === 'block') sfx.block();
    else if (e.type === 'jump') sfx.jump();
    else if (e.type === 'land') sfx.land();
    else if (e.type === 'special') sfx.special();
    else if (e.type === 'bell') sfx.bell();
    else if (e.type === 'ko') sfx.ko();
  }
}

// A debug handle for play-testing: state, not a cheat — it only reads.
window.EMBER = {
  match,
  phase: () => match.phase,
  hp: () => [match.p1.hp, match.p2.hp],
  wins: () => [match.p1.wins, match.p2.wins],
  timer: () => match.timer,
};
