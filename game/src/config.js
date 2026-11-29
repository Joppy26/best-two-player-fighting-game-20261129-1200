// Ember Clash — tuning, stage and move tables. One tick is 1/60s.
// Everything here is a plain number so the whole match can be re-tuned
// from this file alone.

export const STAGE = {
  width: 960,
  height: 540,
  groundY: 472,
  minX: 48,
  maxX: 912,
  roundTime: 60, // seconds on the clock each round
  winsNeeded: 2, // best of 3
};

export const PHYSICS = {
  gravity: 0.55,
  bodyHalfWidth: 30, // fighters cannot overlap closer than this, each side
  walkPush: 0.6,
};

// A move: startup frames before the hitbox appears, active frames the
// hitbox lives, recover frames before the fighter can act again.
export const MOVES = {
  jab:   { name: 'Jab',   startup: 4,  active: 3, recover: 8,  range: 62,  dmg: 3,  knock: 3,  hitstop: 4, stun: 10, meter: 6,  chip: 1 },
  kick:  { name: 'Kick',  startup: 8,  active: 4, recover: 13, range: 92,  dmg: 5,  knock: 6,  hitstop: 5, stun: 14, meter: 9,  chip: 1 },
  heavy: { name: 'Heavy', startup: 14, active: 5, recover: 21, range: 118, dmg: 9,  knock: 12, hitstop: 7, stun: 20, meter: 14, chip: 2 },
};

// The two fighters. Sable is quick with short reach; Rook is slow, hits
// harder, reaches further, and his stone skin shrugs off a tenth of
// every hit. Both build meter by dealing and taking damage.
export const FIGHTERS = {
  sable: {
    key: 'sable',
    name: 'SABLE',
    title: 'the Ember Fox',
    color: '#ff7a2f',
    dark: '#c94a12',
    accent: '#ffd23f',
    height: 138,
    walk: 3.4,
    jumpV: 11.5,
    armor: 1.0, // damage taken multiplier
    special: {
      name: 'Ember Bolt', cost: 100, startup: 16, active: 1, recover: 24,
      speed: 7, dmg: 12, knock: 10, hitstop: 8, stun: 18, radius: 14,
    },
  },
  rook: {
    key: 'rook',
    name: 'ROOK',
    title: 'the Stone Golem',
    color: '#3fa7a0',
    dark: '#1f6f6a',
    accent: '#bfe8e2',
    height: 162,
    walk: 2.4,
    jumpV: 10.0,
    armor: 0.9,
    special: {
      name: 'Quake Wave', cost: 100, startup: 20, active: 1, recover: 28,
      speed: 4.5, dmg: 14, knock: 14, hitstop: 8, stun: 20, radius: 16,
    },
  },
};

export const PHASE = {
  title: 'title',
  intro: 'intro',     // "ROUND n" banner, fighters locked
  fight: 'fight',     // "FIGHT!" banner, then open play
  roundEnd: 'roundEnd',
  matchEnd: 'matchEnd',
};

export const TIMING = {
  introFrames: 70,
  fightBannerFrames: 32,
  roundEndFrames: 150,
  koSlowFrames: 42,
};
