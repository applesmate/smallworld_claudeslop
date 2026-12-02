# Crowded Realms

A conquest board game for 2–6 players: pick a race and a special power, conquer regions, send your race into decline and rise again with a new one. Play online with a room code, pass-and-play on one screen, or against easy, medium and hard bots. Players earn XP from wins, lands conquered and coins collected, save it to an account with a password, and unlock random maps, expansion packs, token skins and titles as they level up.

The map, artwork and rules text are original to this project.

Built with React 19 and Vite. The game rules are plain JavaScript modules with no React in them, so they can be tested and reused on their own.

## Project layout

Each part of the game has its own folder. Rules live in `.js` files; anything that draws on screen lives in that folder's `components/`.

```
src/
├── app/            App shell: screens, game state with undo (useGame), saved preferences
├── core/           Game state, turn order, region fields, constants, seeded randomness
├── land/           Map generation: regions, terrain, symbols, spline borders, names
│   └── components/   MapView, TerrainLayer, TokenLayer, tooltips, legend
├── races/          One file per race (14) with its data, icon and ability hooks
├── powers/         One file per special power (20), same shape as races
├── turn/           actions.js: conquest, redeployment, decline and ending a turn
│   └── components/   TurnPanel and the controls for each phase
├── coins/          The market of races for hire and end-of-turn scoring
├── bots/           easy.js, medium.js, hard.js strategies, shared evaluation, bot runner
├── expansions/     Expansion packs: which races, powers, rules and map styles each adds
├── xp/             XP rewards and levels, player records, where records are stored
├── unlocks/        What each level unlocks: random maps, packs, token skins, gold title
├── account/        Sign in / create account with a password; session handling
├── modes/          Local (pass-and-play / vs bots) and online: who may act on this device;
│                   game options (map, style, expansions)
├── online/         Room codes, seats and saving games; backends for Cloudflare and claude.ai
├── components/     Shared UI: icons, modal, toasts, rulers list, chronicle, header, rules
└── styles/
worker/             Cloudflare Worker: /api for rooms, seats, XP profiles and accounts (D1);
                    everything else is served from dist/
tests/              Node tests for the rules, expansions, bots, accounts and the API
```

### Adding or changing a race or power

Each race in `src/races/` and power in `src/powers/` is one object: name, token count, colour, icon, description, and optional hooks the rules call at the right moment, such as `conquestDiscount`, `onRegionTaken`, `onConquestStart`/`onConquestEnd`, `score`, special `actions` and board `markers`. The full list is at the top of `src/races/index.js` and `src/powers/index.js`. Register a new file in that `index.js` and the rules, bots, reference screens and map pick it up.

## Levels and unlocks

| Level | Unlock |
|---|---|
| 2 | Random maps (a new map every game, rerollable) |
| 3 | **Borderlands** pack: Centaurs, Gnomes, Selkies; Vanguard, Garrisoned, Rallying |
| 5 | **Hexes & Omens** pack: Witches, Wraiths, Imps; Doomed, Plundering, Graverobbing |
| 6 | **Rise of the Lost Tribes** pack: stronger lost tribes that reclaim land; Tribefolk, Liberators |
| 7 | **Strange Lands** pack: Archipelago, Highlands and Marshlands map styles |
| 2–8 | A new token skin at every level (Parchment, Bronze, Jade, Frost, Ember, Obsidian, Starlight) |
| 9 | Gold name and the *Legend* title |

The expansion packs are original to this project. Games use the host's unlocks: a host who has a pack can put it in a game for everyone.

## Accounts

Players can create an account with a name and password (on the home screen) so their XP and unlocks follow them to any device. XP already earned in that browser moves into the new account. Passwords are stored as salted PBKDF2 hashes; eight wrong passwords lock an account for 15 minutes.

Some accounts are **reserved** in `worker/reserved.js`: they can't be registered, and their first sign-in creates them with extra perks (such as everything unlocked and a coloured name). Only a salted hash of each reserved password is stored. Because this repository is public, the owner of a reserved account should **change its password after the first sign-in** (Home → Change password), after which the stored hash no longer matters. To keep reserved accounts out of the repository entirely, set a Worker secret named `RESERVED_ACCOUNTS` with the same JSON shape; it replaces the built-in list.

## Develop

```bash
npm install
npm run dev      # game at http://localhost:5173 (pass-and-play and bots; online rooms need the API below)
npm test         # rules, bots and room API tests (Node 22+)
npm run build    # production build into dist/
```

To run with online rooms and accounts locally: `npm run build`, then `npx wrangler dev`.

## Deploy on Cloudflare Workers

The repository deploys as a Worker with static assets (`wrangler.toml`): the build puts the game in `dist/`, and `worker/index.js` serves it and handles `/api`.

In the Cloudflare dashboard, the Worker's **Settings → Build** should be:

- Build command: **`npm run build`**
- Deploy command: **`npx wrangler deploy`**
- Root directory: **`/`**

The D1 database is linked in `wrangler.toml` (`[[d1_databases]]`, binding `DB`). Every push to `main` builds and deploys. Check `/api/health` on your Worker's address: it should return `{"ok":true,"accounts":true}`.

## How online play works

- Signed-in players are identified by their account session; everyone else by a random id and secret kept in their browser. XP profiles and seats can only be changed by their owner; a room can only be changed by its host and its players.
- Open game pages check for updates about once a second (every 6 seconds in a background tab). Each check is a Function request and counts toward your Cloudflare plan's request allowance.
- Bots in an online room run in the host's browser, so the host should keep the page open.
- Without an account, clearing a browser's site data loses that browser's XP. With an account, signing in again brings it back.
- Rooms idle for 30 days are deleted automatically.
