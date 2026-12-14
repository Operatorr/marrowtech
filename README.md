# 骨 marrowtech

The personal showcase hub for **Alexander Widing** — full-stack & game developer, Stockholm.
A single-screen hub that cards up everything he builds (DoMarrow, MarrowTalk, Ashen Omega,
widing.dev, Vibe Translate, KinRai) plus a journal/blog. Built with [Astro](https://astro.build).

The look is *Scandinavian-minimal meets terminal*: a dark warm-charcoal canvas, Swiss
neo-grotesque type, electric blue + violet accents, quiet Japanese kana accents, streaming
terminal text, and interactive dither / ASCII shader backgrounds.

## Structure

```text
src/
├── components/marrow/   # design-system components (Nav, Hero, ProjectCard, Terminal, …)
├── layouts/             # Base (shell + nav + footer) and BlogPost
├── pages/               # / (hub), /blog, /blog/[slug]
├── content/blog/        # Markdown/MDX posts
├── scripts/             # client behaviors: shaders, terminal streaming, hub interactions
└── styles/              # design tokens + base + component + hub CSS (entry: app.css)
```

- **`/`** — the hub: hero (streaming headline over a WebGL dither field), the six-project
  showcase grid, a journal teaser (latest posts), an about/résumé section, and a contact footer.
- **`/blog`** — the full journal index, restyled to the design system.
- **`/blog/[slug]`** — long-form posts (`src/layouts/BlogPost.astro`, `.mt-prose` styling).

The design system that this implements lives in `design_system/` — it is reference-only and
safe to delete; nothing under `src/` imports from it.

## Commands

| Command        | Action                                       |
| :------------- | :------------------------------------------- |
| `pnpm install` | Install dependencies                         |
| `pnpm dev`     | Start the dev server at `localhost:4321`     |
| `pnpm build`   | Build the production site to `./dist/`        |
| `pnpm preview` | Preview the production build locally          |

## Launch checks

Use Node 22.23.4 or newer. The frozen lockfile was tested with pnpm 10.34.10 and 12.16.1. Run `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test` and `pnpm audit`. Tests build the site and check routes, links, headings, social previews, the feed and the sitemap. Run them without `EVIDENCE_FIXTURES`.

The production hostname is `www.marrowtech.app`. Keep Vercel’s redirect from the bare domain. Review the privacy and terms pages against the hosting account and email practices before deploying.

- Set `workingDraft: true` on unfinished journal entries. The shared post query excludes them from routes, listings and RSS. Keep synthetic posts and their downloads in `fixtures/journal/`. Files in `public/` are always accessible.
- The old Omega draft and fixture URLs have temporary redirects in `vercel.json`. Remove the corresponding redirect when publishing a finished article at one of those URLs.
- Project previews live in `src/assets/previews/`. Astro generates responsive WebP versions. Pages without cover art use `public/social-projects.png`.
- Analytics is off by default. To offer it, enable [Web Analytics in the Vercel project](https://vercel.com/docs/analytics/quickstart), set `PUBLIC_ENABLE_ANALYTICS=true` in the production environment and rebuild. Only visitors who opt in through the footer load the analytics script. Verify opt-in and withdrawal using the production domain after deployment.
