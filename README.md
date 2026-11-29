# euchariaodili.com

The portfolio of Eucharia Odili, product designer. Live at **[euchariaodili.com](https://euchariaodili.com)**.

Designed and built by me with Claude Code: Next.js (App Router), React, TypeScript and plain CSS. Hosted on Vercel.

## What's inside

- **Home**: a short intro with highlighted words that preview the work on hover, and four work cards, always open: one sentence on what she did and what came of it, and an animated visual of the product. Click a card to read its case study.
- **Work** (`/work`): every project as a gallery of tiles, each playing the product's flow.
- **Case studies** (`/work/<project>`): long reads with a section list that follows you as you scroll.
- **About** (`/about`).
- Small touches: a live Lagos clock and a soft fade between pages.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:3000
```

## Where things live

| What | Where |
| --- | --- |
| Home page and intro | `app/page.tsx` |
| Projects: order, colours, links | `lib/projects.ts` |
| Selected work on the home page | `components/WorkCards.tsx` |
| Visuals inside the open cards | `components/visuals/` |
| Work page tiles and their flows | `app/work/page.tsx`, `components/covers/` |
| Case study content | `lib/cases/*.json`, template in `app/work/[slug]/page.tsx` |
| About page | `app/about/` |
| Nav and footer | `components/SiteNav.tsx`, `components/SiteFooter.tsx` |
| Images and video | `public/` |

## Publish

Pushing to `main` deploys to [euchariaodili.com](https://euchariaodili.com) through Vercel.
