# Crowded Realms

A conquest board game for 2–6 players: pick a race and a special power, conquer regions, send your race into decline and rise again with a new one. Play online with a room code, pass-and-play on one screen, or against easy, medium and hard bots. Players earn XP from wins, lands conquered and coins collected.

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
├── xp/             XP rewards and levels, player records, where records are stored
├── modes/          Local (pass-and-play / vs bots) and online: who may act on this device
├── online/         Room codes, seats and saving games; backends for Cloudflare and claude.ai
├── components/     Shared UI: icons, modal, toasts, rulers list, chronicle, header, rules
└── styles/
functions/api/      Cloudflare Pages Function: room, seat and XP profile storage on D1
tests/              Node tests for the rules, bots and the room API
```

### Adding or changing a race or power

Each race in `src/races/` and power in `src/powers/` is one object: name, token count, colour, icon, description, and optional hooks the rules call at the right moment, such as `conquestDiscount`, `onRegionTaken`, `onConquestStart`/`onConquestEnd`, `score`, special `actions` and board `markers`. The full list is at the top of `src/races/index.js` and `src/powers/index.js`. Register a new file in that `index.js` and the rules, bots, reference screens and map pick it up.

## Develop

```bash
npm install
npm run dev      # game at http://localhost:5173 (pass-and-play and bots; online rooms need the API below)
npm test         # rules, bots and room API tests (Node 22+)
npm run build    # production build into dist/
```

To run with online rooms locally: `npm run build`, then `npx wrangler pages dev dist --d1 DB=crowded-realms`.

## Deploy on Cloudflare Pages

**Already deployed the earlier single-file version?** In the Pages project open **Settings → Build** and change:

- Build command: **`npm run build`**
- Build output directory: **`dist`**

Keep the D1 binding (`DB`) as it is. Every push to `main` then builds and deploys.

**Setting up from scratch:**

1. **Create the database.** Cloudflare dashboard → **Storage & Databases → D1 SQL Database → Create**, name it `crowded-realms`. The game creates its own tables.
2. **Connect this repository.** **Workers & Pages → Create → Pages → Import an existing Git repository** and pick this repo.
3. **Build settings.** Framework preset: **None** (or **Vite**). Build command: **`npm run build`**. Build output directory: **`dist`**. Save and Deploy.
4. **Link the database.** Project → **Settings → Bindings → Add → D1 database**. Variable name **`DB`**, database **crowded-realms**.
5. **Redeploy** (Deployments → latest → Retry deployment) so the binding takes effect.

The home screen should say **"Room service ready."** If not, open `/api/health` on your site: `{"ok":true}` means it works; an error about `DB` means repeat steps 4–5.

## How online play works

- Each browser gets a random player id and secret kept in its local storage. XP profiles and seats can only be changed by the browser that owns them; a room can only be changed by its host and its players.
- Open game pages check for updates about once a second (every 6 seconds in a background tab). Each check is a Function request and counts toward your Cloudflare plan's request allowance.
- Bots in an online room run in the host's browser, so the host should keep the page open.
- Clearing a browser's site data loses that browser's XP.
- Rooms idle for 30 days are deleted automatically.
