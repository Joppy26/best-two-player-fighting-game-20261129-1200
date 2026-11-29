// Ember Clash — the match: rounds, the clock, hit resolution, projectiles,
// particles, hit-stop and screen shake. It owns the phase machine
// (title → intro → fight → roundEnd → matchEnd) and the two fighters;
// fighter.js owns how one body moves.

import { PHASE, PHYSICS, STAGE, TIMING } from './config.js';
import { activeHitbox, bodyBox, makeFighter, resetFighter, stepFighter, takeHit } from './fighter.js';
import { makeRng } from './random.js';

export function createMatch(seed = 20261129) {
  const rng = makeRng(seed);
  const match = {
    rng,
    phase: PHASE.title,
    phaseT: 0,
    round: 1,
    timer: STAGE.roundTime * 60,
    p1: makeFighter('sable', 270, 1),
    p2: makeFighter('rook', 690, -1),
    projectiles: [],
    particles: [],
    embers: [], // ambient stage embers, always drifting
    hitstop: 0,
    shake: 0,
    koSlow: 0,
    roundWinner: null,
    matchWinner: null,
    timeUp: false,
    banner: null, // { text, sub } drawn big in the middle of the stage
    seed,
  };
  seedEmbers(match);
  return match;
}

function seedEmbers(match) {
  match.embers = [];
  for (let i = 0; i < 26; i += 1) {
    match.embers.push({
      x: match.rng() * STAGE.width,
      y: match.rng() * STAGE.height,
      s: 1 + match.rng() * 2.2,
      v: 0.2 + match.rng() * 0.5,
      drift: (match.rng() - 0.5) * 0.4,
      a: 0.25 + match.rng() * 0.5,
    });
  }
}

export function startMatch(match) {
  match.p1.wins = 0;
  match.p2.wins = 0;
  match.round = 1;
  match.matchWinner = null;
  startRound(match);
}

function startRound(match) {
  resetFighter(match.p1, 320, 1);
  resetFighter(match.p2, 640, -1);
  match.projectiles = [];
  match.timer = STAGE.roundTime * 60;
  match.roundWinner = null;
  match.timeUp = false;
  match.hitstop = 0;
  match.koSlow = 0;
  match.shake = 0;
  match.phase = PHASE.intro;
  match.phaseT = 0;
  match.banner = { text: `ROUND ${match.round}`, sub: 'First to two rounds takes the night' };
}

/** A hit spark at (x, y): short white-yellow star lines that fly outward. */
export function spawnSparks(match, x, y, big) {
  const n = big ? 14 : 8;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2 + match.rng() * 0.5;
    const sp = (big ? 5 : 3.5) * (0.5 + match.rng());
    match.particles.push({
      kind: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: big ? 16 : 10, maxLife: big ? 16 : 10, size: big ? 3 : 2,
    });
  }
}

function spawnDust(match, x, y, n = 6) {
  for (let i = 0; i < n; i += 1) {
    match.particles.push({
      kind: 'dust', x: x + (match.rng() - 0.5) * 30, y,
      vx: (match.rng() - 0.5) * 2, vy: -match.rng() * 1.2,
      life: 18, maxLife: 18, size: 2 + match.rng() * 3,
    });
  }
}

function spawnText(match, x, y, text, color) {
  match.particles.push({ kind: 'text', x, y, vx: 0, vy: -0.8, life: 40, maxLife: 40, text, color });
}

/** An attack lands: damage, meter, sparks, hit-stop, shake, and maybe a KO. */
function resolveHit(match, attacker, defender, move, hx, hy) {
  const blocked = defender.blocking && defender.onGround && defender.state !== 'hit';
  const dir = attacker.facing;
  takeHit(defender, move, blocked, dir);
  attacker.meter = Math.min(100, attacker.meter + move.meter);
  defender.meter = Math.min(100, defender.meter + move.dmg * 0.8);
  if (blocked) {
    spawnSparks(match, hx, hy, false);
    match.hitstop = 2;
    match.events.push({ type: 'block' });
    spawnText(match, defender.x, defender.y - defender.def.height - 12, 'BLOCK', '#9fd8ff');
    return;
  }
  spawnSparks(match, hx, hy, move.dmg >= 9);
  match.hitstop = move.hitstop;
  if (move.dmg >= 9) match.shake = Math.max(match.shake, 7);
  else match.shake = Math.max(match.shake, 3);
  match.events.push({ type: 'hit', strength: move.dmg >= 12 ? 2 : move.dmg >= 5 ? 1 : 0 });
  spawnText(match, defender.x, defender.y - defender.def.height - 12, `-${Math.round(move.dmg * defender.def.armor)}`, '#ffd23f');
  if (defender.hp <= 0) endRound(match, attacker, defender);
}

function endRound(match, winner, loser) {
  match.roundWinner = winner;
  winner.wins += 1;
  if (winner.wins >= STAGE.winsNeeded) match.matchWinner = winner;
  winner.state = 'win';
  winner.stateT = 0;
  match.koSlow = TIMING.koSlowFrames;
  match.shake = 12;
  match.phase = PHASE.roundEnd;
  match.phaseT = 0;
  match.banner = { text: 'K.O.!', sub: `${winner.name} takes round ${match.round}` };
  match.events.push({ type: 'ko' });
  spawnSparks(match, loser.x, loser.y - 70, true);
  spawnDust(match, loser.x, STAGE.groundY, 14);
}

/** Fire the fighter's special: an ember bolt (Sable) or a quake wave (Rook). */
function fireSpecial(match, f) {
  const sp = f.def.special;
  f.meter = 0;
  match.projectiles.push({
    owner: f,
    x: f.x + f.facing * 50,
    y: f.key === 'sable' ? f.y - 95 : STAGE.groundY - 22,
    vx: f.facing * sp.speed,
    r: sp.radius,
    dmg: sp.dmg,
    knock: sp.knock,
    hitstop: sp.hitstop,
    stun: sp.stun,
    kind: f.key,
    life: 240,
  });
  match.events.push({ type: 'special' });
}

function stepProjectiles(match) {
  const keep = [];
  for (const p of match.projectiles) {
    p.x += p.vx;
    p.life -= 1;
    const foe = p.owner === match.p1 ? match.p2 : match.p1;
    const box = bodyBox(foe);
    const hit = p.x + p.r > box.x && p.x - p.r < box.x + box.w
      && p.y + p.r > box.y && p.y - p.r < box.y + box.h;
    if (hit && foe.state !== 'ko') {
      const move = { dmg: p.dmg, knock: p.knock, hitstop: p.hitstop, stun: p.stun, chip: 2, meter: 0 };
      resolveHit(match, p.owner, foe, move, p.x, p.y);
      continue;
    }
    if (p.life > 0 && p.x > 0 && p.x < STAGE.width) keep.push(p);
  }
  match.projectiles = keep;
}

function stepParticles(match) {
  match.particles = match.particles.filter((pt) => {
    pt.life -= 1;
    pt.x += pt.vx;
    pt.y += pt.vy;
    if (pt.kind === 'spark') { pt.vx *= 0.92; pt.vy *= 0.92; }
    if (pt.kind === 'dust') { pt.vy += 0.05; pt.vx *= 0.96; }
    return pt.life > 0;
  });
  for (const e of match.embers) {
    e.y -= e.v;
    e.x += e.drift + Math.sin((e.y + match.phaseT) * 0.02) * 0.2;
    if (e.y < -10) { e.y = STAGE.height + 10; e.x = match.rng() * STAGE.width; }
  }
}

/** Keep the fighters facing each other and out of each other's bodies. */
function faceAndSeparate(match) {
  const a = match.p1;
  const b = match.p2;
  if (a.onGround && b.onGround && a.state !== 'attack' && b.state !== 'attack'
    && a.state !== 'hit' && b.state !== 'hit' && a.state !== 'ko' && b.state !== 'ko') {
    a.facing = a.x < b.x ? 1 : -1;
    b.facing = b.x < a.x ? 1 : -1;
  }
  const minGap = PHYSICS.bodyHalfWidth * 2;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minGap && a.y > STAGE.groundY - 200 && b.y > STAGE.groundY - 200) {
    const push = (minGap - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x = Math.max(STAGE.minX, a.x - push * dir);
    b.x = Math.min(STAGE.maxX, b.x + push * dir);
  }
}

/**
 * Step the whole match one tick. `intents` is { p1, p2 } from input.js
 * (or the autopilot in ai.js). Sounds and particles the step caused are
 * returned as events for main.js to play.
 */
export function stepMatch(match, intents) {
  match.events = [];
  match.phaseT += 1;

  if (match.phase === PHASE.title) {
    // Idle fighters behind the title; no fighting yet.
    stepParticles(match);
    return match.events;
  }

  if (match.phase === PHASE.intro) {
    if (match.phaseT === 1) match.events.push({ type: 'bell' });
    if (match.phaseT >= TIMING.introFrames) {
      match.phase = PHASE.fight;
      match.phaseT = 0;
      match.banner = { text: 'FIGHT!', sub: '' };
    }
    stepParticles(match);
    return match.events;
  }

  if (match.phase === PHASE.roundEnd) {
    if (match.koSlow > 0) {
      match.koSlow -= 1;
      stepParticles(match);
      return match.events;
    }
    if (match.phaseT >= TIMING.roundEndFrames + TIMING.koSlowFrames) {
      if (match.matchWinner) {
        match.phase = PHASE.matchEnd;
        match.phaseT = 0;
        match.banner = { text: `${match.matchWinner.name} WINS!`, sub: `${match.matchWinner.title} — press R or click Rematch to fight again` };
      } else if (match.replayRound) {
        match.replayRound = false;
        startRound(match); // a drawn round is fought again, same number
      } else {
        match.round += 1;
        startRound(match);
      }
    }
    stepParticles(match);
    return match.events;
  }

  if (match.phase === PHASE.matchEnd) {
    stepParticles(match);
    return match.events;
  }

  // PHASE.fight
  if (match.phaseT === TIMING.fightBannerFrames) match.banner = null;
  if (match.hitstop > 0) {
    match.hitstop -= 1;
    stepParticles(match);
    return match.events;
  }

  match.timer -= 1;
  if (match.timer <= 0) {
    // Time up: the healthier fighter takes the round; a dead heat replays it.
    match.timeUp = true;
    if (match.p1.hp === match.p2.hp) {
      match.banner = { text: 'DRAW', sub: 'Dead even — the round is fought again' };
      match.phase = PHASE.roundEnd;
      match.phaseT = 0;
      match.roundWinner = null;
      match.replayRound = true;
      match.events.push({ type: 'bell' });
      return match.events;
    }
    const winner = match.p1.hp > match.p2.hp ? match.p1 : match.p2;
    const loser = winner === match.p1 ? match.p2 : match.p1;
    loser.state = 'ko';
    endRound(match, winner, loser);
    match.banner = { text: 'TIME UP', sub: `${winner.name} takes round ${match.round} on health` };
    return match.events;
  }

  // Step both fighters, then resolve the attacks that are live now.
  const ev1 = [];
  const ev2 = [];
  const toward1 = match.p1.x < match.p2.x ? 1 : -1;
  const toward2 = -toward1;
  stepFighter(match.p1, intents.p1, toward1, ev1);
  stepFighter(match.p2, intents.p2, toward2, ev2);
  faceAndSeparate(match);
  for (const e of [...ev1, ...ev2]) {
    if (e.type === 'special') fireSpecial(match, e.fighter);
    match.events.push(e);
  }
  stepProjectiles(match);
  for (const [attacker, defender] of [[match.p1, match.p2], [match.p2, match.p1]]) {
    const hb = activeHitbox(attacker);
    if (!hb || attacker.hasHit) continue;
    const bb = bodyBox(defender);
    const overlap = hb.x < bb.x + bb.w && hb.x + hb.w > bb.x && hb.y < bb.y + bb.h && hb.y + hb.h > bb.y;
    if (overlap && defender.state !== 'ko') {
      attacker.hasHit = true;
      const hx = attacker.facing === 1 ? hb.x + hb.w : hb.x;
      const hy = hb.y + hb.h / 2;
      resolveHit(match, attacker, defender, attacker.move, hx, hy);
      if (match.phase !== PHASE.fight) break;
    }
  }
  if (match.shake > 0) match.shake *= 0.88;
  stepParticles(match);
  return match.events;
}

/** Rematch from the end screen: same fighters, wins cleared. */
export function rematch(match) {
  startMatch(match);
}
