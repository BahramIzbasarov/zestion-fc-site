# Zestion FC

Mobile-first fan site for Zestion FC, an amateur EA FC Pro Clubs team. English by default, with an EN/RU toggle. Every stat is read from JSON at runtime.

Agent notes, including the data contract, are in [CLAUDE.md](CLAUDE.md).

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

The production build is a static site. `npm run build` writes `dist/`.

## Update the data

At runtime the site fetches the live club files from:

`https://raw.githubusercontent.com/BahramIzbasarov/zestion-fc-data/main/data/`

Those files are `report.json`, `narrative.json`, `opponents.json`, `jokes.json`, `club_page_awards.json`, `reactions.json`, `report.en.md`, `report.ru.md`, and `report.schema.json`. The host serves them as `text/plain` with `max-age=300`, so the site reads the body as text and parses the JSON itself. A new match does not need a rebuild: reload the page, or wait for the five-minute refresh.

The last live files are kept on the device, so a repeat visit shows them at once and refreshes in the background. If the fetch fails and nothing is kept, the site falls back to the bundled copy in `public/data/`.

`scripts/update-data.sh` still refreshes that bundled fallback:

```bash
scripts/update-data.sh path/to/new-json-folder
# or: scripts/update-data.sh path/to/zestion-data.zip
```

The script copies these files into `public/data/`:

- `report.json` — canonical archive: matches, players, rage-quits, opponents, narrative, awards
- `jokes.json` — roast lines and lore
- `narrative.json` — storylines and history (used if `report.json` is missing a narrative block)
- `opponents.json` — opponent snapshots
- `club_page_awards.json` — Ballon d'Rat winner and awards snapshot
- `reactions.json` — Rat's report for a match, keyed by match ID
- `report.schema.json` — schema reference, including the split DNF goal fields
- `report.en.md` / `report.ru.md` — human-readable reports, stored with the data

The Awards section of the Club tab reads the Ballon d'Rat winner from `club_page_awards.json`. Rage-quit scores use `our_dnf_actual_goals_*` and `opp_dnf_actual_goals_*`, kept apart from completed-match goals.

The Awards section and the Home tab read the Ballon d'Rat race, weekly power ranking, momentum, records, and the evening recap from those files. Nothing in those panels is hardcoded.

Every tab and each match page shows `data_as_of` and `latest_match` in Europe/Prague time. A match URL is `#/matches/<matchId>`. The match page shows the score, `played_at`, status, event badges, the player stats table, and the Rat's report from `reactions.json` when that match has one. Report Markdown is escaped before it is rendered.

Do not hardcode scores, ratings, or award winners in the UI. Lore such as positions and nicknames lives in `src/lib/lore.ts`.

## Cards

A strong or shameful performance earns the player a special card: hat-trick, perfect 10, saviour, red mist, and so on. The site works them out from the match data on load, so a new match brings new cards without a rebuild. The rules are listed in the Cards tab and live in `src/lib/cards.ts`.

## OVR

Player cards use a computed OVR from `players_all` (completed matches plus rage-quits with recovered stats):

```
52
+ average rating × 3.6
+ goals per game × 7
+ assists per game × 4.5
+ (pass % − 70) × 0.10
+ (tackle % − 25) × 0.06
+ MOTM × 0.7
− red cards × 0.9
− 1.5 for each game short of 5
```

The result is rounded and clamped to 55–92. Players with 0 games have no OVR.

Ballon d'Rat winners get a gold card. Rage-quitter of the Year gets a red-tinted card.

## Lore images

Phone screenshots in the source kit were cropped to the poster art and exported as WebP under `public/lore/`.
