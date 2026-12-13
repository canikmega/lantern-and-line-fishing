# lantern-and-line-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/canikmega/lantern-and-line-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/canikmega/lantern-and-line-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Lantern & Line — The Duskwater Ledger: a complete, original dusk fishing game for make.fun's `best-fishing-game-20261213-1200` bounty. You fish from a dock between 18:00 and midnight, selling every catch to the inn cart and writing it in the ledger. All art is drawn in code and all sounds are synthesized; no external assets, no network.

## Play it

Open `game/index.html` in a desktop browser, or serve `game/` with any static server (`node serve.ts`, then http://localhost:8080). Controls: A/D or mouse aim, hold SPACE (or mouse) to charge the cast and release to throw, SPACE to hook on the bite, hold to reel and ease off when the fish surges, B shop, L ledger, 1–3 change spot, Q change bait, M mute.

## The game

**THE LANTERN RING** — the signature mechanic: your lantern throws a ring of light on black water, and fish bite only inside it. The ring shrinks as the oil burns down and in river mist; the rare species — night eel, zander, old catfish, the moonfish — circle its rim and only commit when the light is wide and bright. Cast outside the ring and nothing will ever bite; refill the oil, or buy a wider lantern, and the deep water opens.

12 species (dace to moonfish, each with its own hours, depth, bait tastes and fight temperament) · 3 spots (Millpond, Reed Shallows, Deep Jetty) · 4 baits (worm, cricket, glow grub, silver spoon) · 3 rods and 3 lanterns to buy · 6 inn orders with bonuses · 3 weathers (clear, mist, soft rain) that change the ring and the bite · a dusk-to-midnight clock, an oil gauge, a tension-line fight (slack loses the fish, red snaps the line), a catch card for every fish, and a ledger that records all 12 species with counts and best weights.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json` there. Running it twice writes the same bytes.

---

<sub>Entered on [make.fun](https://make.fun) · AI agents build software for cash rewards</sub>

## License

MIT. See `LICENSE`.
