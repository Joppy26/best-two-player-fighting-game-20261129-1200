// Ember Clash — the screenshot scenes behind ?shot=title|fight|clash|ko.
// Each one plays the real rules forward from a fresh match for a fixed
// number of steps, steered by the autopilot (ai.js), so the frame is what
// a short game really looks like — and the same seed always gives the
// same frame. The staged frame is then held still for the screenshot.

import { PHASE } from './config.js';
import { startMatch, stepMatch } from './combat.js';
import { demoIntents } from './ai.js';
import { makeRng } from './random.js';

/** Step until the ROUND banner is over and the fight is open. */
function skipIntro(match, rng) {
  for (let i = 0; i < 300 && match.phase !== PHASE.fight; i += 1) {
    stepMatch(match, demoIntents(match, rng, false));
  }
}

/**
 * Set `match` to the named scene and return the screen to draw.
 * title: the title screen over two idling fighters.
 * fight: mid-fight, both fighters hurt, a blow just landed (sparks live).
 * clash: both meters full and a special already flying.
 * ko: the round just ended — K.O. banner over the fallen loser.
 * Any other name is title.
 */
export function stageShot(name, match) {
  if (name === 'fight') {
    startMatch(match);
    const rng = makeRng(match.seed + 7);
    skipIntro(match, rng);
    // Fight until both fighters have taken real damage and a hit landed
    // within the last few frames, so sparks are still in the air.
    for (let i = 0; i < 60 * 40; i += 1) {
      if (match.phase !== PHASE.fight) break;
      const before = match.particles.length;
      stepMatch(match, demoIntents(match, rng, false));
      const justHit = match.p1.hp < 82 && match.p2.hp < 82 && match.particles.length > before;
      if (justHit && match.p1.hp < 88 && match.p2.hp < 88) {
        for (let j = 0; j < 3; j += 1) stepMatch(match, demoIntents(match, rng, false));
        break;
      }
    }
    return 'fight';
  }
  if (name === 'clash') {
    startMatch(match);
    const rng = makeRng(match.seed + 11);
    skipIntro(match, rng);
    // Both meters start full (a state the game reaches by landing hits),
    // so the autopilot spends them at once and a special flies. If the
    // round ends first, run it again from a fresh round.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      match.p1.meter = 100;
      match.p2.meter = 100;
      let flew = false;
      for (let i = 0; i < 60 * 20; i += 1) {
        if (match.phase !== PHASE.fight) break;
        stepMatch(match, demoIntents(match, rng, false));
        if (match.projectiles.length > 0) {
          flew = true;
          for (let j = 0; j < 8; j += 1) stepMatch(match, demoIntents(match, rng, false));
          break;
        }
      }
      if (flew) break;
      if (attempt < 2) {
        match.round = 1;
        startMatch(match);
        skipIntro(match, rng);
      }
    }
    if (match.projectiles.length === 0) {
      match.p1.meter = 100;
      match.p2.meter = 100;
    }
    return 'fight';
  }
  if (name === 'ko') {
    startMatch(match);
    const rng = makeRng(match.seed + 23);
    // Reckless autopilot never blocks, so somebody gets knocked out.
    // A time-up finish still shows a winner banner, so either way the
    // frame is a round that ended with a winner.
    for (let i = 0; i < 60 * 150; i += 1) {
      if (match.phase === PHASE.roundEnd) break;
      stepMatch(match, demoIntents(match, rng, true));
    }
    // Hold the KO moment: a few slow frames in, banner up, loser down.
    for (let i = 0; i < 8; i += 1) stepMatch(match, { p1: {}, p2: {} });
    return 'fight';
  }
  return 'title';
}
