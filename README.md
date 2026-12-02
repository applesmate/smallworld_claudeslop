# Crowded Realms

A conquest board game for 2–6 players: pick a race and a special power, conquer regions, send your race into decline and rise again with a new one. Play online with a room code, pass-and-play on one screen, or against easy, medium and hard bots. Players earn XP from wins, lands conquered and coins collected.

The map, artwork and rules text are original to this project.

## What's in here

| Path | What it is |
|---|---|
| `public/index.html` | The whole game (one self-contained page) |
| `functions/api/[[path]].js` | Cloudflare Pages Function: room codes, seats and XP profiles |
| `schema.sql` | Database tables (for reference — the Function creates them automatically) |

## Deploy on Cloudflare Pages (from GitHub, no command line)

1. **Create the database.** In the Cloudflare dashboard open **Storage & Databases → D1 SQL Database → Create**, name it `crowded-realms`, and create it. Leave it empty; the game sets up its own tables.
2. **Connect this repository.** Open **Workers & Pages → Create → Pages → Import an existing Git repository**, authorise GitHub if asked, and pick `applesmate/smallworld_claudeslop`.
3. **Build settings.** Framework preset: **None**. Build command: leave **empty**. Build output directory: **`public`**. Then **Save and Deploy**.
4. **Link the database.** In the new project open **Settings → Bindings → Add → D1 database**. Variable name: **`DB`** (capitals). Database: **crowded-realms**. Save.
5. **Redeploy** so the binding takes effect: **Deployments**, then on the latest deployment choose **Retry deployment** (or push any commit).
6. Open `https://<your-project>.pages.dev`. The home screen should say **"Room service ready."**

Every push to `main` redeploys automatically. To use your own domain: project → **Custom domains → Set up a domain**.

### If online play says it's unavailable

Open `https://<your-project>.pages.dev/api/health`.

- `{"ok":true}` — the service works; reload the game page.
- An error about the `DB` binding — repeat steps 4 and 5 (the variable name must be exactly `DB`).
- A 404 page — the Function wasn't deployed; check that the build output directory is `public` and the repo still has the `functions` folder at the top level.

## Deploy from the command line instead (optional)

With Node.js installed, after doing steps 1 and 4 above for a project named `crowded-realms`:

```bash
npx wrangler login
npx wrangler pages deploy public --project-name crowded-realms
```

## How online play works

- Each browser gets a random player id and secret kept in its local storage. XP profiles and seats can only be changed by the browser that owns them; a room can only be changed by its host and its players.
- Open game pages check for updates about once a second (every 6 seconds in a background tab). Each check is a Function request and counts toward your Cloudflare plan's request allowance.
- Bots in an online room run in the host's browser, so the host should keep the page open.
- Clearing a browser's site data loses that browser's XP.
- Rooms idle for 30 days are deleted automatically.
