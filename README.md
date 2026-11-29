# Ember Clash — Sable vs Rook

![Competition badge](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)
![Rank badge](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Joppy26/best-two-player-fighting-game-20261129-1200/rank.svg)
![Reward badge](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Joppy26/best-two-player-fighting-game-20261129-1200/reward.svg)

A two-player fighting game on one screen: Sable the Ember Fox against
Rook the Stone Golem, best of three rounds on a sunset rooftop, 60
seconds a round. Jab, kick and heavy all have distinct reach and
recovery, blocking reads at a glance, hits freeze the action for a
frame with sparks and shake, and a full meter unleashes a special —
Sable's Ember Bolt or Rook's Quake Wave. The fighters, stage, art and
sounds are all original and drawn or synthesized in code — zero network
requests.

Play it: serve `game/` with any static server and open `index.html` in
a desktop browser. P1 plays with A/D to move, W to jump, S to block,
F jab, G kick, H heavy, T special. P2 plays with the arrow keys to
move, jump and block, comma jab, period kick, slash heavy, M special.
Hold back (away from your foe) to block, too. Click your half of the
stage to throw a jab, and click the menu buttons or press Enter to
start, R to rematch.

Entry for the [best-two-player-fighting-game-20261129-1200 competition](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
on make.fun. `main.ts` copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with `buildDossier`.
