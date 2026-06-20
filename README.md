# Hacker News Jobs Board

A Next.js job board that pulls live YC company job postings straight from the
[Hacker News API](https://github.com/HackerNews/API). Built with the App
Router, TypeScript, Tailwind CSS, shadcn/ui components, and a touch of GSAP
for the load-more entrance animation.

## Features

- Fetches the live list of job story IDs from `jobstories.json`, then loads
  each posting's details from `item/{id}.json`.
- Renders 6 postings per page, with a **Load more jobs** button that fetches
  the next 6 from the already-cached ID list.
- Job titles link out to the posting's `url` (opened in a new tab) whenever
  one is present; postings without a `url` render as plain text.
- Each card shows the poster's username and an absolute timestamp
  (`5/12/2023, 5:01:12 AM` style), plus a YC batch badge (e.g. `YC W22`)
  parsed out of the title when present.
- Loading skeletons on first load, a staggered GSAP fade-in for newly loaded
  cards, inline error handling if the API is unreachable, and an empty state
  if there are no jobs.
- Built entirely with shadcn/ui primitives (`Button`, `Badge`, `Skeleton`)
  styled with a custom warm-paper / Hacker-News-orange design system.

## Tech stack

| Layer       | Choice                                  |
| ----------- | ---------------------------------------- |
| Framework   | Next.js 14 (App Router, TypeScript)      |
| Styling     | Tailwind CSS + CSS variables             |
| Components  | shadcn/ui (Button, Badge, Skeleton)      |
| Icons       | lucide-react                             |
| Animation   | GSAP (`gsap.context`, stagger fade-in)   |
| Fonts       | Inter (sans) + JetBrains Mono (mono), via `next/font/google` |
| Data source | Hacker News public Firebase API          |

## Getting started

```bash
# 1. Install dependencies
npm install

# 2. Run the dev server
npm run dev

# 3. Open the app
# http://localhost:3000
```

To build for production:

```bash
npm run build
npm run start
```

No environment variables or API keys are required — the Hacker News API is
public and unauthenticated.

> **Note on fonts:** the app loads Inter and JetBrains Mono from Google Fonts
> at build time via `next/font/google`. If you're building in an offline or
> network-restricted environment, swap the import in `app/layout.tsx` for
> local fonts or system font stacks.

## Project structure

```
hn-jobs-board/
├── app/
│   ├── globals.css        # Tailwind base + design tokens (paper, ember orange, hairlines)
│   ├── layout.tsx         # Root layout, font loading, metadata
│   └── page.tsx           # Page shell — masthead header + <JobsBoard />
├── components/
│   ├── ui/
│   │   ├── button.tsx     # shadcn Button
│   │   ├── badge.tsx      # shadcn Badge (used for YC batch tags)
│   │   └── skeleton.tsx   # shadcn Skeleton (loading state)
│   ├── job-card.tsx        # Single job posting card
│   ├── job-card-skeleton.tsx
│   └── jobs-board.tsx      # Client component: fetching, pagination, GSAP
├── lib/
│   ├── hn-api.ts           # fetchJobIds, fetchJobById, fetchJobsPage, formatters
│   ├── types.ts            # HNJob interface
│   └── utils.ts            # cn() class merge helper (shadcn convention)
├── components.json         # shadcn/ui config
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
├── next.config.js
├── package.json
└── README.md
```

## How pagination works

1. On mount, `JobsBoard` fetches the **entire** list of job story IDs once
   (`fetchJobIds`) — this is a single lightweight array of numbers.
2. It then fetches details for the first 6 IDs in parallel
   (`fetchJobsPage(ids, page=0, pageSize=6)`).
3. Clicking **Load more jobs** fetches the next 6 IDs from the same cached
   list (`page + 1`), appends them to state, and re-runs the entrance
   animation only on the newly added cards.
4. The button disappears once every ID in the list has been loaded.

This keeps the UI responsive without re-fetching the ID list on every page,
and avoids over-fetching job details up front.

## Design notes

The visual direction leans into Hacker News' own vernacular rather than a
generic card-grid: a warm paper background, hairline dividers instead of
heavy box-shadows, monospace metadata (poster, timestamp) paired with a
clean sans-serif for titles, and the real HN orange (`#ff6600`) as the single
accent color. Each card carries a thin left-edge accent rail that animates in
with GSAP when new postings load, acting as the page's one signature motion
moment rather than scattering animation everywhere.

## Customization

- **Page size**: change `PAGE_SIZE` in `components/jobs-board.tsx`.
- **Timestamp format**: swap `formatAbsoluteTime` for `formatRelativeTime` in
  `lib/hn-api.ts` (both are included) inside `components/job-card.tsx`.
- **Color tokens**: edit the CSS variables in `app/globals.css` and the
  `ember` / `paper` / `wire` colors in `tailwind.config.js`.

## Attribution

Job data courtesy of the [Hacker News API](https://github.com/HackerNews/API),
provided by Y Combinator. This project is not affiliated with or endorsed by
Hacker News or Y Combinator.
