# Zestion FC

Notes for a coding agent working on this site. Human overview: `README.md`.

## Stack

- Vite, React 19, TypeScript, Tailwind CSS 4
- Recharts for the two line charts, loaded on demand
- GSAP with `@gsap/react` for motion. Import `gsap` and `useGSAP` from `src/lib/motion.ts`, and check `motionOk()` before animating
- Fonts: Sofia Sans and Sofia Sans Extra Condensed, via `@fontsource-variable`. Both cover Cyrillic; any replacement must too
- Static site. `npm run build` writes `dist/`. There is no app server and no database.

## Run locally

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

`npm run lint` runs oxlint. `npm run build` runs `tsc -b` and then Vite.

## Project structure

```
index.html                 App shell, favicon, link-preview tags
src/main.tsx               React mount
src/App.tsx                Page shell, language toggle, data load, tab chrome
src/i18n.ts                EN and RU UI strings
src/types.ts               Types for the loaded JSON
src/index.css              Tailwind entry and a few shared classes
src/tabs/                  One file per tab or Club section, plus MatchPage
src/components/FutCard.tsx The FC-style card: one SVG for every size
src/components/CardArt.tsx Colours and artwork for each card kind
src/components/CardViews.tsx Card strip, avatar chip, tilting card, full-screen viewer
src/components/Evening.tsx Evening recap on Home
src/components/MePanel.tsx "Which one are you?" and the visitor's own form on Home
src/components/Compare.tsx Player against teammate, in the player sheet
src/components/Tabs.tsx    Sliding tabs, segmented control, swipeable pager
src/components/            Player sheet, rows, shared UI, data-as-of line
src/lib/cards.ts           Which card a performance earns
src/lib/route.ts           Hash parsing, opening and closing sheets, Back
src/lib/load.ts            Runtime data fetch, on-device copy, and fallback
src/lib/evening.ts         Playing sessions joined with their matches
src/lib/me.ts              Who the visitor is, and which cards are new to them
src/lib/share.ts           Draws a card as a PNG for the share sheet
src/lib/words.ts           Russian formulas, award details, week dates
src/lib/format.ts          Scores, dates, Prague timestamps
src/lib/club.ts            Ballon race, weekly power, biggest win/defeat
src/lib/ovr.ts             Player card OVR
src/lib/lore.ts            Positions and nicknames that are not in the JSON
src/lib/markdown.ts        Escaped Markdown for Rat reports
public/data/               Bundled fallback copy of the club files
public/lore/               Club images
public/og.jpg              Link preview image
scripts/update-data.sh     Copies a data drop into public/data/
```

## Routing and tabs

Routing is hash-based. Reloading a hash URL works on the static host.

| Hash | View |
| --- | --- |
| `#/home` or empty | Home |
| `#/squad` | Squad |
| `#/squad/<gamertag>` | Squad, with that player's sheet open |
| `#/matches` | Match list |
| `#/matches/<matchId>` | Match detail page |
| `#/cards` | Card album and the rules for earning them |
| `#/awards` | Club: awards and records |
| `#/opponents` | Club: opponents |
| `#/rage` | Club: rage-quits |

Any of these can carry `?card=<matchId>~<gamertag>`, which opens that earned card over the page, and `?player=<gamertag>`, which opens that player's sheet over it. `#/matches/<matchId>?view=report` starts on the Rat's report.

Navigate only through `src/lib/route.ts`. It marks the history entries it pushes, so closing a sheet steps back over its entry instead of adding one. Setting `location.hash` directly to close something makes Back reopen it.

`src/lib/route.ts` parses the hash; `src/App.tsx` rereads it on load and on `hashchange`. An unknown hash falls back to Home.

The five tabs are Home, Matches, Cards, Squad, and Club. Club holds Awards, Opponents, and Rage-quits as sections, each with its own hash. Desktop uses the header nav. Mobile uses the floating bottom nav. Tapping a match goes to `#/matches/<matchId>`. That match page is a full view, not a sheet. A player sheet opens over the current page, and closing it leaves the visitor where they were.

English is the default. The EN/RU control writes `zestion-lang` in `localStorage`. `ru` selects Russian; anything else stays English.

## On the device

`localStorage` holds `zestion-lang`, `zestion-me` (the gamertag the visitor picked, or `none`), and `zestion-seen` (the newest match they have seen, for the "New" mark on cards). The Cache API holds the last good live files under `zestion-data`.

## Special cards

`src/lib/cards.ts` derives cards in the browser from `matches[].events` and `matches[].players`. Nothing is stored and the data files do not change. A player gets at most one card per match, for the strongest rule met, in the order of `EARNED_KINDS`. `redmist`, `runaway`, and `ghost` are shame cards. A good card is worn on the profile while its match is among that player's last 3; a shame card only while it is their latest match. Without either, the player wears a base card: Ballon d'Rat for the winner, then gold, silver, or bronze by OVR rank.

The rules are described to visitors in `cards.kinds` in `src/i18n.ts`. Change both together.

## Data contract

This contract must not break. The owner's bots maintain the data loading inputs and the JSON format. Site structure, tabs, navigation, layout, and styling are free to change, as long as the site still reads this contract.

### Runtime fetch

At runtime the site fetches every club file from:

`https://raw.githubusercontent.com/BahramIzbasarov/zestion-fc-data/main/data/`

Required files, all of them:

- `report.json`
- `narrative.json`
- `opponents.json`
- `jokes.json`
- `club_page_awards.json`
- `reactions.json`
- `report.en.md`
- `report.ru.md`
- `report.schema.json`

The host serves these as `text/plain` with `max-age=300`. Read the body as text and parse JSON yourself. Do not rely on `response.json()` or on a JSON content type. CORS currently allows the browser fetch. A new match must show up without a rebuild: the app loads on open, again when the tab becomes visible, and every five minutes.

On open the site shows the live files saved on the last visit, if there are any, and replaces them when the fetch finishes.

If the remote fetch fails, keep the saved files. With none saved, fall back to the bundled copy in `public/data/`, served at `/data/`. Keep the same file names there. `scripts/update-data.sh` refreshes that fallback. The fallback is a snapshot; the live source is the GitHub URL above.

`src/lib/load.ts` is the data loading layer. Keep the remote URL, the file list, text parsing, and the bundled fallback compatible with the published files.

### Field names

`report.schema.json` is the field reference, including `_files`. Read that schema before changing how a field is used. Do not rename fields, and do not invent replacements for them.

Important names the site already depends on:

- `report.json` `data_as_of`: ISO time with the Prague offset. This is when the published content last changed.
- `report.json` `latest_match`: `{ matchId, timestamp, opponent, score }`. `score` is `Zestion:opponent`, and for a DNF match it is the real score at abandonment.
- `report.json` `matches[]`: `matchId`, `opponent`, `result`, `ea_score`, `actual_score`, `played_at`, `events`, `players`.
- `result` values: `win`, `draw`, `loss`, `dnf_loss` (we quit), `dnf_win` (they quit).
- `matches[].events[]`: `{ kind, player, en, ru, value }`. `player` is a gamertag or null. Render an unknown `kind` from the `en` / `ru` text.
- Event kinds currently documented in `_files.events.kinds`: `hat_trick`, `brace`, `perfect_10`, `motm`, `red_card`, `clean_sheet`, `biggest_win`, `biggest_loss`, `opponent_quit`, `we_quit`, `left_early`, `late_join`, `scoring_streak`, `losing_streak_broken`, `winning_streak_broken`, `unattributed_goals`, `comeback`.
- `reactions.json` is an object keyed by `matchId`. Each value is `{ matchId, en, ru, written_at, card? }`. `en` and `ru` may contain Markdown. Ignore `card`.
- `club_page_awards.json` `ballonDRat.winner` is the Ballon d'Rat winner. Read the winner from that file.
- DNF goal totals stay split: `our_dnf_actual_goals_for` / `our_dnf_actual_goals_against` and `opp_dnf_actual_goals_for` / `opp_dnf_actual_goals_against`. Completed-match goals are `goals_for_completed` / `goals_against_completed`. Keep DNF scores out of completed-match averages.

Do not hardcode scores, ratings, award winners, or match counts in the UI. Lore that is not in the JSON, such as positions and nicknames, lives in `src/lib/lore.ts`.

### Match routes and deep links

A match URL is `#/matches/<matchId>`, where `matchId` is `report.json` `matches[].matchId`. Opening or reloading that URL must show the same match. The current page shows the score block on top, then Summary (cards earned and events), Players, and Rat's report as tabs. Together they cover:

- score, opponent, `played_at`, and status: completed, DNF we quit, or DNF they quit
- event badges from `matches[].events`
- the player stats table for that match
- the Rat's report from `reactions.json` when that match has one

Hide the Rat's report entirely when the match has no entry. Render report Markdown safely: escape the source and do not pass raw HTML through. Follow the EN/RU toggle, and show `written_at`.

### Language and the data-as-of line

Every tab and each match page shows a data-as-of line built from `data_as_of` and `latest_match`, in Europe/Prague time, following the EN/RU toggle. The current English line looks like `EA data as of 20:41, 30 Dec · last match: FantaCalcio 5:4`. The wording can change with the layout. The line still has to use those fields and Prague time.

Wherever a match has one main score it is the real one: `actual_score` when present, otherwise `ea_score`. The EA score is small print next to it.

Formulas and award details in the data are English only. `src/lib/words.ts` translates formulas by their exact text and shows the original when that text changes. Update the translation when a formula changes.

## Production

Production is published from Grok Build, at `https://zestion-fc.apps.grok.bot`. Work on a branch. The owner asks to have that branch merged and the site republished. A data-only change in the GitHub data repo does not need a site rebuild. A code change does need a republish after merge.
