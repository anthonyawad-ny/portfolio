# anthonyawad.org

Personal portfolio for Anthony Awad. Plain HTML, CSS, and JavaScript with **no build step and no dependencies**.

## Run it locally

Requires Node 18+.

```bash
npm run dev     # http://localhost:4321
npm test        # checks the 8-puzzle presets are solvable and optimal
```

(No `npm install` needed.)

## Where things live

```
site/                         ← everything that gets deployed
  index.html                  ← ALL page content: intro, Now, projects, About
  styles.css                  ← design tokens at the top (colors, fonts)
  main.js                     ← hero art drawn in code, optional video loop, nav highlight
  puzzle.js                   ← 8-puzzle A* solver + replay (presets at the top)
  anthony-awad-projects.txt   ← the downloadable project overview
  assets/hero/                ← hero.jpg, hero-loop.mp4 (from Higgsfield)
  assets/about/               ← headshot.jpg
docs/higgsfield.md            ← prompts + export specs for visual assets
legacy/                       ← untouched copy of the original ChatGPT Sites version
tools/                        ← local server and puzzle verifier
```

### Editing content

- **Hero buttons and Contact:** placeholders for Résumé (`site/assets/anthony-awad-resume.pdf`), LinkedIn, and email are in HTML comments next to the hero `.actions` and in the Contact section. Uncomment them once the real links exist.
- **Selected work:** the three featured cards (`.featured`) and two compact links (`.also`) sit right below the hero. Each points to a case study, one `<article id="…">` in `site/index.html`. Keep the cards in sync with the articles.
- **"Now" section:** find `<!-- ============ NOW (short) ============ -->`. Keep it to about four one-line items and update the `Updated <time>` date.
- **Project overview download:** edit `site/anthony-awad-projects.txt`.
- **Colors and fonts:** the variables at the top of `site/styles.css`.
- **Puzzle presets:** `PRESETS` in `site/puzzle.js`. Run `npm test` after changing them and update the option labels in `index.html` to match the move counts it prints.

## Visual assets (Higgsfield)

See [`docs/higgsfield.md`](docs/higgsfield.md) for the art direction, prompts, and export sizes. In short:

| File | Purpose | If missing |
|---|---|---|
| `site/assets/hero/hero.jpg` | Hero image | Code-drawn chart/graph art shows instead |
| `site/assets/hero/hero-loop.mp4` | Ambient loop (opt-in: also set `data-src` on the `<video>` in `index.html`) | Skipped. It never plays for reduced-motion users |
| `site/assets/about/headshot.jpg` | About photo | "AA" monogram shows instead |

Credentials never go in this repo. `.gitignore` blocks `.env` files.

## Deploy

The `site/` folder is the whole website, so any static host works. Recommended: **GitHub Pages** (free, HTTPS, deploys on every push). This repo includes `.github/workflows/pages.yml`, which publishes `site/`.

1. Create a GitHub repo (e.g. `anthonyawad-ny/portfolio`) and push this project.
2. In the repo: **Settings → Pages → Source: GitHub Actions**.
3. Once it's live at `https://anthonyawad-ny.github.io/portfolio/`, add the custom domain under **Settings → Pages → Custom domain** → `anthonyawad.org`, then update DNS (below). Turn on **Enforce HTTPS** once the certificate is issued.

### DNS cut-over (Namecheap → Domain List → anthonyawad.org → Advanced DNS)

Don't change anything until the preview is approved. The values below are for GitHub Pages. Records as of 2026-11-30, kept here for rollback:

| Type | Host | Value |
|---|---|---|
| A | @ | 162.159.143.30 |
| A | @ | 172.66.3.26 |
| CNAME/redirect | www | Namecheap parking page |
| TXT | @ | `v=spf1 include:spf.efwd.registrar-servers.com ~all` (email forwarding, keep it) |

New records for GitHub Pages:

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | anthonyawad-ny.github.io. |

Remove the two old `@` A records and any www parking/redirect record. Leave the SPF TXT record. Verify with:

```bash
dig +short A anthonyawad.org
curl -sI https://anthonyawad.org | head -1
```
