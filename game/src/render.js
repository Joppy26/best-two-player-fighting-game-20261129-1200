// Ember Clash — everything the eye sees, drawn on one canvas in code:
// the sunset rooftop stage, the two fighters in their poses, the HUD
// (health, meter, timer, round pips), the particles and the banners.
// No images anywhere: every pixel is a shape drawn here.

import { STAGE } from './config.js';

const W = STAGE.width;
const H = STAGE.height;
const GROUND = STAGE.groundY;

export const TITLE_BUTTONS = {
  start: { x: 330, y: 398, w: 300, h: 56 },
  controls: { x: 330, y: 464, w: 300, h: 44 },
};
export const REMATCH_BUTTON = { x: 330, y: 400, w: 300, h: 56 };

function inside(b, x, y) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}
export function titleButtonAt(x, y) {
  if (inside(TITLE_BUTTONS.start, x, y)) return 'start';
  if (inside(TITLE_BUTTONS.controls, x, y)) return 'controls';
  return null;
}
export function rematchButtonAt(x, y) {
  return inside(REMATCH_BUTTON, x, y) ? 'rematch' : null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** The stage: sunset sky, low sun, skyline, torches, plank floor. */
function drawStage(ctx, match, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1d1440');
  sky.addColorStop(0.45, '#7a2d5e');
  sky.addColorStop(0.75, '#e2603a');
  sky.addColorStop(1, '#f7a54a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Low sun with a warm halo.
  const sunX = 480, sunY = 330;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 180);
  halo.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  halo.addColorStop(1, 'rgba(255, 214, 130, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 180, sunY - 180, 360, 360);
  circle(ctx, sunX, sunY, 58, '#ffd682');
  circle(ctx, sunX, sunY, 46, '#ffedb0');

  // Distant skyline, two depths so the stage reads deep.
  ctx.fillStyle = '#3a2350';
  const far = [[0, 300, 90, 170], [80, 330, 70, 140], [150, 290, 110, 180], [260, 340, 60, 130], [640, 310, 100, 160], [730, 340, 80, 130], [810, 300, 150, 170]];
  for (const [x, y, w, h] of far) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#241636';
  const near = [[30, 360, 120, 112], [180, 380, 90, 92], [300, 350, 130, 122], [700, 370, 110, 102], [850, 355, 110, 117]];
  for (const [x, y, w, h] of near) ctx.fillRect(x, y, w, h);
  // Tiny lit windows in the near blocks.
  ctx.fillStyle = 'rgba(255, 205, 110, 0.75)';
  for (let i = 0; i < 40; i += 1) {
    const bx = near[i % near.length][0];
    const by = near[i % near.length][1];
    ctx.fillRect(bx + 8 + ((i * 37) % 90), by + 10 + ((i * 53) % 60), 5, 7);
  }

  // Plank floor.
  const floor = ctx.createLinearGradient(0, GROUND, 0, H);
  floor.addColorStop(0, '#6b4a2f');
  floor.addColorStop(1, '#3d2716');
  ctx.fillStyle = floor;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND);
    ctx.lineTo(x - 24, H);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, GROUND);
  ctx.lineTo(W, GROUND);
  ctx.strokeStyle = '#2a1a0e';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Torches at the stage edges, flames flickering.
  drawTorch(ctx, 70, GROUND, time);
  drawTorch(ctx, W - 70, GROUND, time);
}

function drawTorch(ctx, x, baseY, time) {
  ctx.fillStyle = '#4a2c14';
  ctx.fillRect(x - 5, baseY - 52, 10, 52);
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(x - 9, baseY - 58, 18, 10);
  const fl = Math.sin(time * 9 + x) * 3;
  ctx.fillStyle = '#ff9a2f';
  ctx.beginPath();
  ctx.moveTo(x - 9, baseY - 58);
  ctx.quadraticCurveTo(x - 16 + fl, baseY - 84, x + fl, baseY - 96);
  ctx.quadraticCurveTo(x + 16 + fl, baseY - 84, x + 9, baseY - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.moveTo(x - 5, baseY - 58);
  ctx.quadraticCurveTo(x - 8, baseY - 74, x, baseY - 82);
  ctx.quadraticCurveTo(x + 8, baseY - 74, x + 5, baseY - 58);
  ctx.closePath();
  ctx.fill();
  const glow = ctx.createRadialGradient(x, baseY - 70, 4, x, baseY - 70, 60);
  glow.addColorStop(0, 'rgba(255, 170, 60, 0.35)');
  glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 60, baseY - 130, 120, 120);
}

/** One fighter, drawn in local space: origin at the feet, +x forward. */
function drawFighter(ctx, f, time) {
  const def = f.def;
  const h = def.height;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(f.facing, 1);

  if (f.state === 'ko') {
    // Flat on the ground, head away from the winner.
    ctx.rotate(-Math.PI / 2 * 0.94);
    ctx.translate(0, -14);
    drawBody(ctx, f, def, h, 'ko', time);
    ctx.restore();
    return;
  }

  const bob = f.state === 'idle' ? Math.sin(time * 2.4 + f.x) * 2 : 0;
  const lean = f.state === 'hit' ? -0.16 : f.state === 'walk' ? 0.06 : 0;
  ctx.translate(0, bob);
  ctx.rotate(lean);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, -bob + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBody(ctx, f, def, h, f.state, time);
  ctx.restore();
}

function drawBody(ctx, f, def, h, state, time) {
  const c = def.color;
  const dark = def.dark;
  const acc = def.accent;
  const legSwing = state === 'walk' ? Math.sin(f.walkCycle * 0.55) * 14 : 0;
  const crouch = state === 'block' ? 14 : state === 'hit' && f.blockedHit ? 8 : 0;
  const hipY = -h * 0.52 + crouch;
  const shoulderY = -h * 0.82 + crouch;
  const headY = -h * 0.94 + crouch;

  if (f.key === 'sable') {
    // Tail: a big flame-coloured curve behind the body.
    ctx.strokeStyle = '#e85d1f';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, hipY + 6);
    ctx.quadraticCurveTo(-52, hipY + 4 + Math.sin(time * 3 + f.x) * 5, -58, hipY - 34);
    ctx.stroke();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-40, hipY - 12);
    ctx.quadraticCurveTo(-52, hipY - 20, -56, hipY - 32);
    ctx.stroke();
  }

  // Legs.
  if (state === 'jump') {
    limb(ctx, 0, hipY, -14, hipY + 34, 11, dark);
    limb(ctx, 0, hipY, 16, hipY + 26, 11, dark);
  } else if (state === 'attack' && f.moveKind === 'kick') {
    const ext = attackExt(f);
    limb(ctx, 0, hipY, -12, -8, 11, dark);
    limb(ctx, 0, hipY, ext, hipY + 6, 12, c);
  } else if (state === 'attack' && f.moveKind === 'heavy') {
    limb(ctx, 0, hipY, -16, -6, 11, dark);
    limb(ctx, 0, hipY, 14, -4, 11, dark);
  } else {
    limb(ctx, 0, hipY, -12 + legSwing, -4, 11, dark);
    limb(ctx, 0, hipY, 12 - legSwing, -4, 11, dark);
  }

  // Torso: slim for the fox, a slab for the golem.
  ctx.fillStyle = c;
  if (f.key === 'rook') {
    rr(ctx, -26, shoulderY - 6, 52, hipY - shoulderY + 14, 10);
    ctx.fill();
    // Stone plates across the chest.
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(-22, shoulderY + 4, 44, 6);
    ctx.fillRect(-22, shoulderY + 18, 44, 6);
    ctx.fillStyle = dark;
    ctx.fillRect(-26, shoulderY - 6, 52, 5);
  } else {
    rr(ctx, -17, shoulderY - 4, 34, hipY - shoulderY + 12, 12);
    ctx.fill();
    ctx.fillStyle = '#ffe9c9';
    rr(ctx, -11, shoulderY + 6, 22, hipY - shoulderY, 9);
    ctx.fill();
  }

  // Head.
  if (f.key === 'sable') {
    // Fox ears.
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-14, headY + 6);
    ctx.lineTo(-18, headY - 22);
    ctx.lineTo(-4, headY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, headY - 8);
    ctx.lineTo(10, headY - 24);
    ctx.lineTo(16, headY + 4);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 0, headY, 17, c);
    // Muzzle + eye.
    circle(ctx, 12, headY + 5, 8, '#ffe9c9');
    circle(ctx, 14, headY + 3, 2.4, '#241608');
    circle(ctx, 6, headY - 4, 3, '#241608');
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(16, headY + 2);
    ctx.lineTo(22, headY + 5);
    ctx.lineTo(16, headY + 8);
    ctx.closePath();
    ctx.fill();
  } else {
    // Golem head: a small stone block with glowing eyes.
    ctx.fillStyle = dark;
    rr(ctx, -13, headY - 12, 28, 24, 5);
    ctx.fill();
    ctx.fillStyle = acc;
    ctx.fillRect(0, headY - 4, 10, 3);
    ctx.fillRect(-9, headY - 4, 5, 3);
    // Shoulder boulders.
    circle(ctx, -26, shoulderY + 2, 13, dark);
    circle(ctx, 26, shoulderY + 2, 13, dark);
  }

  drawArms(ctx, f, def, shoulderY, state, time);
}

/** How far an attack's limb has extended, 0..1 of the swing. */
function attackExt(f) {
  if (!f.move) return 0;
  const t = f.stateT;
  if (t < f.move.startup) return (t / f.move.startup) * 0.4;
  if (t < f.move.startup + f.move.active) return 1;
  const rec = (t - f.move.startup - f.move.active) / f.move.recover;
  return Math.max(0, 1 - rec);
}

function drawArms(ctx, f, def, shoulderY, state, time) {
  const c = def.color;
  const dark = def.dark;
  const ext = state === 'attack' ? attackExt(f) : 0;
  const guardY = shoulderY + 16;

  if (state === 'attack' && f.moveKind === 'jab') {
    // Rear arm stays guarding; front arm snaps out.
    limb(ctx, -4, shoulderY, -16, guardY + 8, 9, dark);
    limb(ctx, 2, shoulderY, 12 + ext * 52, guardY - 2 + ext * 4, 10, c);
    circle(ctx, 12 + ext * 52, guardY - 2 + ext * 4, 7, dark);
    return;
  }
  if (state === 'attack' && f.moveKind === 'heavy') {
    // Both arms sweep overhead, then down.
    const swing = ext < 0.5 ? -30 + ext * 60 : 30 - (ext - 0.5) * 40;
    limb(ctx, 0, shoulderY, 26, shoulderY - 34 + swing, 11, c);
    limb(ctx, 0, shoulderY, -6, shoulderY - 20 + swing, 10, dark);
    return;
  }
  if (state === 'attack' && f.moveKind === 'special') {
    // Both palms thrust forward; the projectile is already flying.
    const glow = 0.6 + 0.4 * Math.sin(time * 20);
    ctx.fillStyle = `rgba(255, 210, 63, ${glow})`;
    circle(ctx, 44, guardY, 12, `rgba(255, 210, 63, ${glow})`);
    limb(ctx, 0, shoulderY, 34, guardY - 4, 10, c);
    limb(ctx, 0, shoulderY, 30, guardY + 10, 10, dark);
    return;
  }
  if (state === 'attack' && f.moveKind === 'kick') {
    limb(ctx, -2, shoulderY, -18, guardY + 10, 9, dark);
    limb(ctx, 2, shoulderY, 18, guardY - 6, 9, c);
    return;
  }
  if (state === 'block' || (state === 'hit' && f.blockedHit)) {
    // Forearms crossed in front: the guard reads at a glance.
    limb(ctx, -2, shoulderY, 22, guardY + 2, 10, c);
    limb(ctx, 2, shoulderY, 20, guardY + 14, 10, dark);
    return;
  }
  if (state === 'hit') {
    // Arms flung back by the blow.
    limb(ctx, 0, shoulderY, -24, shoulderY - 8, 9, dark);
    limb(ctx, 0, shoulderY, -18, shoulderY + 16, 9, c);
    return;
  }
  if (state === 'win') {
    // Victor's raised fist, bobbing.
    const up = Math.sin(time * 5) * 4;
    limb(ctx, 0, shoulderY, 20, shoulderY - 40 + up, 10, c);
    circle(ctx, 20, shoulderY - 44 + up, 8, dark);
    limb(ctx, 0, shoulderY, -18, guardY + 8, 9, dark);
    return;
  }
  // Idle / walk / jump guard: fists up, elbows in.
  const sway = state === 'idle' ? Math.sin(time * 2.4 + f.x) * 2 : 0;
  limb(ctx, -2, shoulderY, 14, guardY + sway, 9, c);
  limb(ctx, 2, shoulderY, 10, guardY + 10 - sway, 9, dark);
}

/** Projectiles: Sable's ember bolt, Rook's quake wave. */
function drawProjectiles(ctx, match, time) {
  for (const p of match.projectiles) {
    if (p.kind === 'sable') {
      const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r + 12);
      g.addColorStop(0, 'rgba(255, 240, 160, 0.95)');
      g.addColorStop(0.5, 'rgba(255, 140, 40, 0.8)');
      g.addColorStop(1, 'rgba(255, 80, 20, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 12, 0, Math.PI * 2);
      ctx.fill();
      circle(ctx, p.x, p.y, p.r * 0.7, '#fff3b0');
    } else {
      // A rolling slab of cracked stone with dust behind it.
      ctx.fillStyle = '#8fa8a4';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1f6f6a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x - p.r * 0.6, p.y - p.r * 0.4);
      ctx.lineTo(p.x, p.y + p.r * 0.3);
      ctx.lineTo(p.x + p.r * 0.5, p.y - p.r * 0.5);
      ctx.stroke();
      circle(ctx, p.x - p.r * 1.4, p.y + 6, 4, 'rgba(180,160,130,0.7)');
      circle(ctx, p.x - p.r * 2.0, p.y + 8, 3, 'rgba(180,160,130,0.5)');
    }
  }
}

function drawParticles(ctx, match) {
  for (const pt of match.particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    if (pt.kind === 'spark') {
      ctx.strokeStyle = `rgba(255, 220, 90, ${a})`;
      ctx.lineWidth = pt.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x - pt.vx * 2.4, pt.y - pt.vy * 2.4);
      ctx.stroke();
    } else if (pt.kind === 'dust') {
      ctx.fillStyle = `rgba(200, 180, 150, ${a * 0.6})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size * (1.6 - a * 0.6), 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.kind === 'text') {
      ctx.font = 'bold 17px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = a;
      ctx.fillText(pt.text, pt.x, pt.y);
      ctx.globalAlpha = 1;
    }
  }
  // Ambient embers drifting up through the stage.
  for (const e of match.embers) {
    ctx.fillStyle = `rgba(255, ${150 + Math.floor(e.a * 60)}, 60, ${e.a * 0.7})`;
    ctx.fillRect(e.x, e.y, e.s, e.s);
  }
}

/** Health, meter, timer and round pips across the top. */
function drawHud(ctx, match) {
  const barW = 380, barH = 20, y = 26;
  const p1 = match.p1, p2 = match.p2;

  function healthBar(x, w, hp, alignRight) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1, 0, -0.12, 1, 0, 0);
    ctx.fillRect(0, 0, w, barH);
    ctx.restore();
    const frac = Math.max(0, hp / 100);
    const col = frac > 0.5 ? '#7ddc4f' : frac > 0.25 ? '#ffc93f' : '#ff4d3d';
    ctx.fillStyle = col;
    ctx.save();
    ctx.translate(x, y);
    ctx.transform(1, 0, -0.12, 1, 0, 0);
    if (alignRight) ctx.fillRect(w * (1 - frac), 0, w * frac, barH);
    else ctx.fillRect(0, 0, w * frac, barH);
    ctx.restore();
    ctx.strokeStyle = '#0e0a18';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 2, y - 2, w + 4, barH + 4);
  }

  // Names.
  ctx.font = 'bold 20px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('P1 · SABLE', 40, y - 6);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7fe0d4';
  ctx.fillText('ROOK · P2', W - 40, y - 6);

  healthBar(40, barW, p1.hp, false);
  healthBar(W - 40 - barW, barW, p2.hp, true);

  // Round pips under each bar.
  for (let i = 0; i < 2; i += 1) {
    circle(ctx, 56 + i * 26, y + barH + 14, 7, i < p1.wins ? '#ffd23f' : 'rgba(255,255,255,0.25)');
    circle(ctx, W - 56 - i * 26, y + barH + 14, 7, i < p2.wins ? '#7fe0d4' : 'rgba(255,255,255,0.25)');
  }

  // Timer in the middle.
  const secs = Math.max(0, Math.ceil(match.timer / 60));
  ctx.fillStyle = '#14102a';
  ctx.beginPath();
  ctx.arc(W / 2, y + 12, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = secs <= 10 ? '#ff4d3d' : '#ffffff';
  ctx.fillText(String(secs), W / 2, y + 21);

  // Meter bars: fill as the fighter earns it; full meter burns bright.
  function meterBar(x, fighter, alignRight) {
    const mw = 220, mh = 9, my = y + barH + 30;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x, my, mw, mh);
    const frac = fighter.meter / 100;
    ctx.fillStyle = frac >= 1 ? '#ffd23f' : fighter.def.accent;
    if (alignRight) ctx.fillRect(x + mw * (1 - frac), my, mw * frac, mh);
    else ctx.fillRect(x, my, mw * frac, mh);
    if (frac >= 1) {
      ctx.font = 'bold 12px Arial, sans-serif';
      ctx.textAlign = alignRight ? 'right' : 'left';
      ctx.fillStyle = '#ffd23f';
      ctx.fillText(`${fighter.def.special.name.toUpperCase()} READY`, alignRight ? x + mw : x, my + 24);
    }
  }
  meterBar(40, p1, false);
  meterBar(W - 40 - 220, p2, true);
}

function drawBanner(ctx, match) {
  if (!match.banner) return;
  const b = match.banner;
  ctx.textAlign = 'center';
  ctx.font = '900 64px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(b.text, W / 2 + 3, 203);
  const grad = ctx.createLinearGradient(0, 140, 0, 210);
  grad.addColorStop(0, '#ffe27a');
  grad.addColorStop(1, '#ff7a2f');
  ctx.fillStyle = grad;
  ctx.fillText(b.text, W / 2, 200);
  if (b.sub) {
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(b.sub, W / 2, 238);
  }
}

function drawButton(ctx, b, label, sub) {
  ctx.fillStyle = '#ffd23f';
  rr(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#7a4a00';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.stroke();
  ctx.font = '900 22px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#241608';
  ctx.fillText(label, b.x + b.w / 2, b.y + (sub ? 26 : 35));
  if (sub) {
    ctx.font = 'bold 13px Arial, sans-serif';
    ctx.fillText(sub, b.x + b.w / 2, b.y + 44);
  }
}

/** The whole frame for a fight phase (intro / fight / roundEnd / matchEnd). */
export function drawFrame(ctx, match, time) {
  ctx.save();
  if (match.shake > 0.4) {
    // Deterministic jitter from the clock, so a frozen frame is stable.
    ctx.translate(Math.sin(time * 91.7) * match.shake * 0.5, Math.cos(time * 83.3) * match.shake * 0.5);
  }
  drawStage(ctx, match, time);
  drawFighter(ctx, match.p1, time);
  drawFighter(ctx, match.p2, time);
  drawProjectiles(ctx, match, time);
  drawParticles(ctx, match);
  ctx.restore();
  if (match.phase !== 'title') drawHud(ctx, match);
  drawBanner(ctx, match);
  if (match.phase === 'matchEnd') {
    drawButton(ctx, REMATCH_BUTTON, 'REMATCH', 'press R or click here');
  }
  // Controls reminder along the bottom.
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G kick · H heavy · T special      P2: ←/→ move · ↑ jump · ↓ block · , jab · . kick · / heavy · M special', W / 2, H - 12);
}

/** The title screen: logo, the fighters idling on stage, menu buttons. */
export function drawTitle(ctx, match, time, showControls) {
  drawStage(ctx, match, time);
  drawFighter(ctx, match.p1, time);
  drawFighter(ctx, match.p2, time);
  drawParticles(ctx, match);

  ctx.textAlign = 'center';
  ctx.font = '900 84px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillText('EMBER CLASH', W / 2 + 4, 148);
  const grad = ctx.createLinearGradient(0, 70, 0, 150);
  grad.addColorStop(0, '#ffe27a');
  grad.addColorStop(1, '#ff7a2f');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER CLASH', W / 2, 144);
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Sable the Ember Fox  vs  Rook the Stone Golem', W / 2, 186);
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('A two-player fighting game — best of three rounds, 60 seconds a round.', W / 2, 214);

  drawButton(ctx, TITLE_BUTTONS.start, 'START FIGHT', 'or press Enter');
  ctx.fillStyle = 'rgba(20,10,30,0.85)';
  rr(ctx, TITLE_BUTTONS.controls.x, TITLE_BUTTONS.controls.y, TITLE_BUTTONS.controls.w, TITLE_BUTTONS.controls.h, 8);
  ctx.fill();
  ctx.font = 'bold 16px Arial, sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('HOW TO PLAY  (C)', W / 2, TITLE_BUTTONS.controls.y + 28);

  if (showControls) {
    ctx.fillStyle = 'rgba(10,6,24,0.92)';
    rr(ctx, 180, 90, 600, 360, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 2;
    rr(ctx, 180, 90, 600, 360, 12);
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd23f';
    ctx.font = '900 24px "Arial Black", Arial, sans-serif';
    ctx.fillText('HOW TO PLAY', 210, 130);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Arial, sans-serif';
    const lines = [
      'P1 — SABLE (left):  A/D move · W jump · S block',
      '        F jab · G kick · H heavy · T Ember Bolt (full meter)',
      'P2 — ROOK (right):  ←/→ move · ↑ jump · ↓ block',
      '        , jab · . kick · / heavy · M Quake Wave (full meter)',
      '',
      'Hold back (away from your foe) to block, too.',
      'Click your half of the stage to throw a jab.',
      'Land hits to fill your meter. Full meter = special.',
      'First to two rounds wins the night. R rematches.',
    ];
    lines.forEach((line, i) => ctx.fillText(line, 210, 164 + i * 26));
    ctx.font = 'bold 14px Arial, sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('Press C or click HOW TO PLAY to close.', 210, 164 + lines.length * 26 + 8);
  }
}
