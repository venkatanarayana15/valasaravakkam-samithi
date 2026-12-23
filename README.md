# Valasaravakkam Samithi — Website

Official website of the **Valasaravakkam Samithi** (Sri Sathya Sai Seva
Organisation, Chennai Metro West).

Next.js (App Router) + Tailwind CSS 4 front end, a standalone Node admin CMS
(`admin/`), and an optional Catalyst serverless backend (`catalyst/`).

## Quick start (local dev)

```bash
npm install
npm run dev          # site on :3000

cd admin && node server.mjs   # CMS API on :3001
```

> **Switching between Windows and WSL/Linux?** `node_modules` contains
> platform-specific native binaries (Tailwind/lightningcss, sharp). If you move
> the checkout between operating systems, delete `node_modules` and run
> `npm ci` again inside the OS you are actually using.

Open http://localhost:3000. Without the admin server running, the site falls
back to built-in static content automatically.

## Admin console

The CMS runs at http://localhost:3001 (or http://localhost:3000/admin while the
site is running in dev). Locally no token is set, so any non-empty login and
password works; in production start it with `ADMIN_TOKEN` and use that as the
password.

| Section | Controls on the public site |
| --- | --- |
| Upcoming Events | Festival banner and dated programs (past events auto-expire) |
| Weekly Services | Activity cards: schedule, venue, contact |
| Coordinators | Seva council on the homepage |
| Gallery Folders | Gallery covers, folders and captions |
| Homepage Memories | The Memories strip on the homepage |
| About Content | Core-activity text in About |
| Page Content | Headings, descriptions and button labels (blank rows fall back to built-in text) |
| Counters & Stats | The four counters under the hero |
| Activity Levels | Percentage bars (section hides when empty) |
| Members / Balvikas Children | Private records — never published |
| Site Settings | Name, address, phone, email, map, social links, navigation |

Edits are written to the content store and the public site reads them back:
homepage sections update on the next load, while server-rendered gallery pages
can take up to 60 seconds (ISR revalidation).

### Editing workflow

- Open any section from the sidebar or the dashboard cards. Lists have a
  list/grid toggle, search, sorting and drag-to-reorder rows.
- **Add / Edit** opens a section-based editor with hints, a live preview and
  draft-status notes (for example whether an event is still visible on the
  site). Press `Ctrl+Enter` to save the item and `Esc` to close.
- **Site Settings** is split into Identity, Contact, Social links and
  Navigation tabs, with a live preview of the site identity.
- When you change anything, a **Save & publish** bar appears at the bottom of
  the screen (plus **Unsaved changes** in the top bar). Click it or press
  `Ctrl+S` to publish all pending edits to the live store; **Discard** reloads
  the live content instead.

## Production

```bash
npm run build && npm start
ADMIN_TOKEN=<long-random-string> node admin/server.mjs   # REQUIRED in prod
./start.sh                                               # or run both
```

Environment variables (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `ADMIN_TARGET` | Admin API base for rewrites (default `http://localhost:3001`) |
| `ADMIN_TOKEN` | Shared secret gating CMS mutations + private reads |
| `BALVIKAS_PHONES_JSON` | Server-only JSON map of Balvikas centre id → guru mobile number. Never commit real numbers; the public page only shows masked values and reveals one number at a time after a human check + rate limit. |
| `CATALYST_SITE_API_URL` | Catalyst function URL; when set, content is read from Catalyst (falls back to `NEXT_PUBLIC_FUNCTION_URL`, the name Slate uses) |
| `NEXT_PUBLIC_ASSET_BASE` | Serve images from Stratus bucket instead of `/public` |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin used for SEO metadata/sitemap |

## SEO

- Metadata, Open Graph, Twitter cards and canonical URLs in `src/app/layout.tsx`
- JSON-LD structured data (Organization, LocalBusiness, Event, ImageGallery)
  rendered from live CMS data — see `src/lib/seo.ts`
- `src/app/sitemap.ts` and `src/app/robots.ts` emit `/sitemap.xml` and `/robots.txt`

## Security notes

- All CMS mutations and the `members`/`balvikas` personal-data collections are
  token-gated (`Authorization: Bearer <ADMIN_TOKEN>`). **Never run the admin
  server without `ADMIN_TOKEN` on a reachable network.**
- Uploads accept raster images only (SVG is rejected: scriptable format).
- JSON collection writes are atomic (temp file + rename).
- See `SECURITY.md` for the audit checklist.

## Deploy targets

- **Vercel / Node host** for the Next.js site (primary)
- **Catalyst** function `site-api` for the content API + contact pipeline —
  see `catalyst/README.md`

The old GitHub Pages static workflow was removed: it predates the Next.js
migration and would publish the repository source instead of a build.
