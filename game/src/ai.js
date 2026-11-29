// Ember Clash — the autopilot: a simple fighting brain used by the
// screenshot scenes (shots.js) to play real matches, and by the title
// screen's idle sparring. It reads the match, not the screen: approach
// when out of range, pick a move when in range, block sometimes when the
// opponent winds up, jump now and then. `reckless` never blocks, so a
// staged KO arrives quickly.

export function autopilot(match, me, foe, rng, reckless = false) {
  const intent = { move: 0, jump: false, block: false, jab: false, kick: false, heavy: false, special: false };
  if (me.state === 'ko' || me.state === 'hit' || me.state === 'attack') return intent;

  const dist = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x ? 1 : -1;
  const foeAttacking = foe.state === 'attack' && foe.stateT < foe.move.startup;

  // Block a telegraphed blow sometimes — never when reckless.
  if (!reckless && foeAttacking && dist < 170 && rng() < 0.45) {
    intent.block = true;
    return intent;
  }

  // Full meter and a clear lane: spend it.
  if (me.meter >= 100 && dist > 200 && rng() < 0.5) {
    intent.special = true;
    return intent;
  }

  if (dist > 130) {
    // Out of reach: close the gap, with an occasional hop.
    intent.move = toward;
    if (rng() < 0.01) intent.jump = true;
    return intent;
  }

  // In range: pick a move by distance, weighted by the fighter's style.
  const roll = rng();
  if (dist < 70) {
    if (roll < 0.45) intent.jab = true;
    else if (roll < 0.75) intent.kick = true;
    else if (roll < 0.9) intent.heavy = true;
    else intent.move = -toward; // step back, breathe
  } else if (dist < 105) {
    if (roll < 0.4) intent.kick = true;
    else if (roll < 0.65) intent.heavy = true;
    else if (roll < 0.85) intent.move = toward;
    else intent.jab = true;
  } else {
    if (roll < 0.4) intent.heavy = true;
    else if (roll < 0.7) intent.move = toward;
    else if (roll < 0.85) intent.kick = true;
    else intent.jump = true;
  }
  return intent;
}

/** Both fighters on autopilot: the intents for one tick of a demo fight. */
export function demoIntents(match, rng, reckless = false) {
  return {
    p1: autopilot(match, match.p1, match.p2, rng, reckless),
    p2: autopilot(match, match.p2, match.p1, rng, reckless),
  };
}
