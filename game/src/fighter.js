// Ember Clash — one fighter: its body, its state machine, its moves.
// A fighter is a small state machine: idle, walk, jump, attack, hit,
// block, ko, win. The match (combat.js) owns the clock, the rounds and
// the hit resolution; this file owns how a single body moves and acts.

import { FIGHTERS, MOVES, PHYSICS, STAGE } from './config.js';

export function makeFighter(key, x, facing) {
  const def = FIGHTERS[key];
  return {
    key,
    def,
    name: def.name,
    title: def.title,
    x,
    y: STAGE.groundY, // feet
    vx: 0,
    vy: 0,
    facing, // 1 faces right, -1 faces left
    hp: 100,
    meter: 0,
    wins: 0,
    state: 'idle', // idle | walk | jump | attack | hit | block | ko | win
    stateT: 0, // frames spent in this state
    move: null, // active move def, while attacking
    moveKind: null, // 'jab' | 'kick' | 'heavy' | 'special'
    hasHit: false, // this attack already landed once
    blockedHit: false, // the last blow was blocked (guard pose, not recoil)
    blocking: false,
    onGround: true,
    walkCycle: 0,
  };
}

export function resetFighter(f, x, facing) {
  f.x = x;
  f.y = STAGE.groundY;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.hp = 100;
  f.meter = 0;
  f.state = 'idle';
  f.stateT = 0;
  f.move = null;
  f.moveKind = null;
  f.hasHit = false;
  f.blockedHit = false;
  f.blocking = false;
  f.onGround = true;
}

function setState(f, state) {
  f.state = state;
  f.stateT = 0;
}

/** True while the fighter can start a new action. */
export function canAct(f) {
  return f.state === 'idle' || f.state === 'walk' || f.state === 'block';
}

/** The attack hitbox while a move is in its active frames, else null. Specials hit through their projectile, never a melee box. */
export function activeHitbox(f) {
  if (f.state !== 'attack' || !f.move || f.moveKind === 'special') return null;
  const t = f.stateT;
  if (t < f.move.startup || t >= f.move.startup + f.move.active) return null;
  const reach = f.move.range;
  const x0 = f.facing === 1 ? f.x + 10 : f.x - 10 - reach;
  return { x: x0, y: f.y - f.def.height + 18, w: reach, h: 84 };
}

/** The body box a hitbox is tested against. */
export function bodyBox(f) {
  return {
    x: f.x - PHYSICS.bodyHalfWidth,
    y: f.y - f.def.height,
    w: PHYSICS.bodyHalfWidth * 2,
    h: f.def.height,
  };
}

/**
 * Step one fighter for a tick. `intent` is this player's input for the
 * tick, `toward` is +1/-1 toward the opponent (for block-by-holding-back),
 * and `events` collects sounds and particles for the match to play:
 * { type: 'jump' | 'land' | 'swing' | 'special', ... }.
 */
export function stepFighter(f, intent, toward, events) {
  f.stateT += 1;
  f.blocking = false;

  if (f.state === 'ko' || f.state === 'win') {
    f.vx = 0;
    applyPhysics(f, events);
    return;
  }

  if (f.state === 'hit') {
    // Stun: pushed back, no control, then back to idle.
    f.x += f.vx;
    f.vx *= 0.85;
    if (f.stateT >= f.stunFrames) setState(f, 'idle');
    applyPhysics(f, events);
    return;
  }

  if (f.state === 'attack') {
    const total = f.move.startup + f.move.active + f.move.recover;
    // A heavy lunge carries the fighter a little forward at the start.
    if (f.moveKind === 'heavy' && f.stateT <= f.move.startup) f.x += f.facing * 1.2;
    if (f.moveKind === 'special' && f.stateT === f.move.startup) {
      events.push({ type: 'special', fighter: f });
    }
    if (f.stateT >= total) {
      f.move = null;
      f.moveKind = null;
      setState(f, 'idle');
    }
    applyPhysics(f, events);
    return;
  }

  // Idle / walk / jump / block: the fighter has control.
  const holdingBack = intent.move === -toward;
  const wantBlock = (intent.block || holdingBack) && f.onGround;
  if (wantBlock) {
    setState(f, 'block');
    f.blocking = true;
    f.vx = 0;
  } else if (intent.jump && f.onGround) {
    f.vy = -f.def.jumpV;
    f.onGround = false;
    setState(f, 'jump');
    events.push({ type: 'jump', fighter: f });
  } else if (intent.special && f.meter >= f.def.special.cost && f.onGround) {
    startMove(f, 'special', f.def.special);
    events.push({ type: 'swing', fighter: f });
  } else if (intent.heavy) {
    startMove(f, 'heavy', MOVES.heavy);
    events.push({ type: 'swing', fighter: f });
  } else if (intent.kick) {
    startMove(f, 'kick', MOVES.kick);
    events.push({ type: 'swing', fighter: f });
  } else if (intent.jab) {
    startMove(f, 'jab', MOVES.jab);
    events.push({ type: 'swing', fighter: f });
  } else if (intent.move !== 0 && f.onGround) {
    setState(f, 'walk');
    f.walkCycle += 1;
    f.x += intent.move * f.def.walk;
  } else if (!f.onGround && intent.move !== 0) {
    // Air steering: slower than walking, so jumps stay committal.
    f.x += intent.move * f.def.walk * 0.6;
  } else if (f.onGround) {
    setState(f, 'idle');
  }

  applyPhysics(f, events);
}

function startMove(f, kind, move) {
  f.move = move;
  f.moveKind = kind;
  f.hasHit = false;
  f.vx = 0;
  setState(f, 'attack');
}

function applyPhysics(f, events) {
  if (!f.onGround) {
    f.vy += PHYSICS.gravity;
    f.y += f.vy;
    if (f.y >= STAGE.groundY) {
      f.y = STAGE.groundY;
      f.vy = 0;
      f.onGround = true;
      if (f.state === 'jump') setState(f, 'idle');
      events.push({ type: 'land', fighter: f });
    }
  }
  f.x = Math.max(STAGE.minX, Math.min(STAGE.maxX, f.x));
}

/** Put a fighter into hit stun (or block stun) after a blow lands. `dir` is the attacker's facing, so the blow pushes away from them. */
export function takeHit(f, move, blocked, dir) {
  if (blocked) {
    f.hp = Math.max(0, f.hp - move.chip);
    f.stunFrames = 8;
    f.vx = dir * move.knock * 0.5;
    f.blockedHit = true;
    setState(f, 'hit');
    f.stateT = 0;
    return;
  }
  const dmg = Math.round(move.dmg * f.def.armor);
  f.hp = Math.max(0, f.hp - dmg);
  f.stunFrames = move.stun;
  f.vx = dir * move.knock;
  f.blockedHit = false;
  setState(f, 'hit');
  f.stateT = 0;
  if (f.hp <= 0) {
    setState(f, 'ko');
    f.stateT = 0;
  }
}
