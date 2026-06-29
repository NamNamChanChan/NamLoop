# NamLoop

**Test your YouTube video on endless loop.**

NamLoop is a lightweight web app that plays any YouTube video on repeat — the whole
video or a custom **A‑B segment** — using YouTube's official embedded player. It's
built as a **testing and evaluation tool**, not a personal entertainment service.

> [!IMPORTANT]
> **For development and marketing‑test purposes only.** NamLoop is an independent
> project and is **not affiliated with, endorsed by, or sponsored by YouTube or
> Google**. It streams content through YouTube's official IFrame Player — it does
> **not** download, host, or proxy any video. See [Terms & Legal](app/terms/page.tsx).

---

## Who it's for

- **Developers** — verify how a YouTube video loads, plays, seeks, and loops inside
  your own viewers, players, or embedded integrations. Reproduce a clip on repeat
  while you debug.
- **Marketers & content creators** — preview and test **your own** promotional or
  marketing videos on endless loop, trim to the exact A‑B segment you want to
  showcase, and adjust playback speed.

## Features

- 🔁 **Full‑video loop** — restarts the instant a video ends (and skips YouTube's
  related‑videos end screen).
- ✂️ **A‑B segment loop** — set start (A) and end (B) markers and loop just that
  slice; drag the markers on the timeline to fine‑tune.
- ⏩ **Playback speed** — 0.25×–2×.
- 🗂️ **Playlist / queue** — line up multiple videos with **Repeat one** or
  **Repeat all** (advances and wraps).
- 🔢 **Loop counter** — shows how many times you've looped (also in the browser tab).
- 🌗 **Dark mode** — with no flash on load; preference persists.
- 🔗 **Shareable URLs** — every setting (segment, speed, queue, loop mode) lives in
  the URL, so a link reproduces the exact loop.
- 🚫 **Essentially ad‑free** — YouTube's *embedded* player serves far less
  advertising than youtube.com; NamLoop blocks nothing and stays within YouTube's ToS.
- 🔎 **SEO / link previews** — each loop page is server‑rendered with the real video
  title and an Open Graph image.

## How it works

NamLoop is a thin layer over the **YouTube IFrame Player API**:

1. You paste a link (or click a featured video). The URL is parsed to an 11‑character
   video ID and you're routed to `/loop/<id>`.
2. The page server‑renders the video's title and social metadata via YouTube's keyless
   **oEmbed** endpoint, then mounts a `YT.Player`.
3. Looping is driven by the player's `onStateChange` event: on **ENDED** it either
   reloads the video (full loop), seeks back to **A** (A‑B loop), or advances the queue
   (Repeat all). A ~250 ms poll handles the A‑B return and progress UI.

No accounts, no database, no API keys.

## Tech stack

| | |
|---|---|
| Framework | **Next.js 16** (App Router) + **React 19** |
| Language | **TypeScript** |
| Styling | **Tailwind CSS v4** (class‑based dark mode) |
| Video | **YouTube IFrame Player API** + keyless **oEmbed** for titles |
| Tests | **Vitest** (URL‑parser unit tests) |

## Getting started

**Prerequisites:** Node.js **20.9+** and npm.

```bash
npm install      # install dependencies
npm run dev      # start the dev server → http://localhost:3000
```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server (Turbopack). |
| `npm run build` | Production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run unit tests once. |
| `npm run test:watch` | Run unit tests in watch mode. |

## Shareable URL parameters

Loop state is encoded on `/loop/<id>`:

| Param | Meaning | Example |
|---|---|---|
| `a` / `b` | A‑B loop start / end (seconds) | `?a=12.5&b=48` |
| `rate` | Playback speed | `?rate=1.5` |
| `list` | Comma‑separated queue of video IDs | `?list=ID1,ID2` |
| `i` | Current index in the queue | `?i=1` |
| `loop` | `one` (default) or `all` | `?loop=all` |

## Project structure

```
app/
  page.tsx              Landing page (URL input + featured grid)
  loop/[id]/
    page.tsx            Server: metadata + parses shareable state
    LoopClient.tsx      Client orchestrator (loop logic + UI wiring)
  api/oembed/route.ts   Title proxy for the queue (oEmbed is CORS‑restricted)
  terms/page.tsx        Terms & Legal
  layout.tsx            Root layout, metadata, no‑flash theme script
components/             Player, ABLoopBar, PlayerControls, Queue, header/footer, …
lib/
  youtube.ts            URL/ID parsing + thumbnail helpers (unit‑tested)
  youtubeApi.ts         Singleton IFrame API loader
  loopState.ts          Encode/decode URL state
  oembed.ts             Server‑side oEmbed fetch (React cache)
data/featured.ts        Curated featured loops
```

## Deployment

### Vercel / Node hosts

Deploys to **[Vercel](https://vercel.com/new)** (or any Node host) with no
configuration. Set `NEXT_PUBLIC_SITE_URL` to your production URL so canonical and
Open Graph links resolve absolutely.

### Cloudflare Workers

NamLoop is configured to run on **Cloudflare Workers** via the
[OpenNext](https://opennext.js.org/cloudflare) adapter — `wrangler.jsonc` and
`open-next.config.ts` are already set up (`nodejs_compat` enabled; the Next image
optimizer is disabled since the Worker runtime doesn't run it).

```bash
npm run preview        # build + run the Worker locally (workerd)
npx wrangler login     # one-time: authenticate with your Cloudflare account
npm run deploy         # build + deploy to Cloudflare Workers
```

The Worker bundles to ~1 MB gzipped and needs **no Cloudflare resources** (R2/KV) to
deploy. To enable persistent ISR/data caching across isolates later, add an R2
incremental cache binding in `open-next.config.ts`.

## Legal

Use of the Service is subject to the [Terms & Legal](app/terms/page.tsx). You are
responsible for ensuring you hold the rights to any content you test, and for
complying with the [YouTube Terms of Service](https://www.youtube.com/t/terms).
NamLoop is provided "as is", without warranty, and is not responsible for any
commercial use of the Service or of content accessed through it.
