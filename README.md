# 🌸 Petal Kingdom — A Gardening Game

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/wintiap371-oss/petal-kingdom-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/wintiap371-oss/petal-kingdom-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Petal Kingdom** is an original 2D pixel-art gardening game built for the
[make.fun Best Gardening Game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200)
($100, free entry). Grow a tiny garden into a famous flower kingdom: till soil,
plant seeds, water with your can, harvest blooms, crossbreed rare flowers,
fill bouquet orders, welcome visitors and beat the 500-coin target across four
seasons and 28 days.

> Built with [make.fun](https://make.fun) — referral `dc3e4kts`.

## V2 (2 Dec 2026, 22:40 WIB) — visual & readability rebuild

- Flowers redrawn ~2× larger with distinct silhouettes per kind, so every
  growth stage reads at a glance on the judge's contact sheet.
- Warm tilled soil with furrows, damp-soil shading + droplets when watered,
  thirsty/wilted badges that no longer overlap flower names.
- Score is live from the start (was stuck at 0); header, toast line and footer
  buttons no longer overlap; gardener with watering can stands clearly on the
  garden path; visitors carry readable name pills.
- Same mechanics as V1: till → plant → water → harvest, crossbreeding,
  bouquet orders, visitors, missions, levels, 4 seasons / 28 days, 500-coin target.

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No build step, no network requests — everything is local files.

- **WASD / Arrow keys** — walk the garden
- **Mouse click** — till, plant, water or harvest the bed you click
- **1–4** — tools: Hoe, Seeds, Watering Can, Basket
- **Q / E** — choose seeds · **X** — sell your harvest
- **B** — shop (seeds & decorations) · **N** — end the day
- **P** — pause · **M** — mute

## The game

- **Beds with growth stages** — every flower grows seed → sprout → bud → bloom,
  faster in its own season (1.5×) and worth +25% then.
- **Crossbreeding** — two blooming neighbours of the right kinds yield a rare
  seed: Rose × Lavender → Moonbloom, Sunflower × Tulip → Sunset Tulip,
  Daisy × Rose → Pink Peony.
- **Bouquet orders** — harvest the right flowers, fill orders, earn coins + XP.
- **Visitors** — admirers stroll in and tip coins based on garden beauty.
- **Economy** — coins buy seeds, decorations and new beds; missions, levels and
  the 500-coin garden target keep the kingdom growing.
- **Four seasons** — a calendar is always on screen; each season favours
  different flowers.
- **Feel & polish** — watering droplets, harvest sparkles, drifting petals,
  butterflies, bees, floating coin text and synthesized WebAudio sounds
  (no audio files).

## Source layout

| File | Job |
| --- | --- |
| `game/index.html` | Page, canvas and HUD shell |
| `game/src/main.js` | Game loop, states, input, day cycle, staging |
| `game/src/player.js` | The gardener: movement, tools, watering-can art |
| `game/src/beds.js` | Beds: tilling, planting, growth, watering, harvest |
| `game/src/flowers.js` | Flower kinds, seasons, crossbreeding |
| `game/src/orders.js` | Bouquet orders, visitors and tips |
| `game/src/seasons.js` | Four-season calendar |
| `game/src/economy.js` | Coins, levels, missions, target, shop |
| `game/src/audio.js` | Synthesized WebAudio sounds & pad |
| `game/src/render.js` | Pixel-art garden, flowers, particles, HUD |
| `main.ts` | Hand-in program: copies `game/` + `screenshots/`, writes `dossier.json` |

## License

MIT — see [LICENSE](LICENSE).
