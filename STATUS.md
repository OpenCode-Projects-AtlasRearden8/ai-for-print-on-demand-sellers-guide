# STATUS.md

## What was built

A substantive beginner manual in Markdown docs plus a static HTML site for print-on-demand sellers on Etsy, Amazon Merch on Demand, and Redbubble. The project delivers:

- **8 Markdown chapters** (`docs/`) covering the complete weekly loop:
  - AI Brainstorming Without Copying
  - Niche Research With Free Tools
  - Listing Copy That Sounds Like a Person
  - IP Caution and the Trademark-Verification Routine
  - Mockup Checks Before You Upload
  - A Calm Weekly Workflow
  - The Printable Pack
  - Start Here (intro/overview)

- **Static HTML site** generated from the Markdown via `scripts/build.mjs`, producing 8 HTML pages into `site/`:
  - Chapter pages in `site/guide/`
  - Home page at `site/index.html`
  - Printable HTML pages in `site/printables/` (3 worksheets: Design Planner, Listing Checklist, Trademark Check Log)
  - Shared CSS (`site/assets/style.css`) and print styles (`site/assets/printables.css`)
  - Print button JS (`site/assets/print.js`)

- **Three printable PDF worksheets** that print cleanly on letter paper:
  - `design-planner.html` — Idea Capture, Niche Scorecard, Weekly Batch Plan, Weekly Reset (already existed; redesigned and extended)
  - `listing-checklist.html` — Pre-publish checks shared across Etsy/Amazon Merch/Redbubble plus platform-specific columns (new)
  - `trademark-check-log.html` — The six-step Trademark-Verification Routine plus a filled log table with GREEN/AMBER/RED badges (new)

- **README.md** — warm plain-English introduction, who this is for, what the manual will not do, the weekly loop, what's inside, how to use it, voice/philosophy, and before-you-turn-the-page setup checklist.

- **LICENSE** — MIT License with exact copyright line: `Copyright (c) 2026 Asdale Dynamics, LLC`.

- **Test suite** — 5 passing tests via `node --test` verifying: build generates all expected pages, output contains correct navigation and copyright, printable pages exist, LICENSE has the required line, README credits Asdale Dynamics, LLC.

- **Git repository** — initialized with plain commit messages.

## How to run it

```bash
# Generate the static site from Markdown
npm run build

# Open the home page in a browser
open site/index.html

# Run the test suite
npm test
```

The build script (`scripts/build.mjs`) reads all `.md` files from `docs/`, renders them to HTML using a custom markdown renderer, and writes pages into `site/guide/` and `site/index.html`. The site works entirely offline from your hard drive — no install, no account.

## Verification results

- **Build**: Successfully generated 8 pages totaling 16,342 words into `site/` (`npm run build`).
- **Tests**: All 5 tests pass (`npm test` → 5 pass, 0 fail).
- **Printables**: 3 worksheets exist under `site/printables/`, each with styles from `printables.css` and a Print button.
- **LICENSE**: Contains `Copyright (c) 2026 Asdale Dynamics, LLC` as required.
- **README**: Includes `Asdale Dynamics, LLC` credit per style guide.

## Known gaps

- No income promises or earnings projections (intentionally absent per the project's plain-English, no-hype philosophy).
- No AI tool integration beyond copy-paste prompts (tool-neutral; any chat assistant works).
- No live USPTO/web search integration — the Trademark-Verification Routine guides the user through manual searches at `tmsearch.uspto.gov`, `branddb.wipo.int`, etc.
- No user accounts, OAuth, or data collection of any kind (local-first, no secrets, no personal data stored).
- No paid research tool recommendations (free signals covered; paid tools discussed only as optional after first ten sales).

## Who this is for

Dylan Asdale is a registered nurse turned AI author and founder of ASDALE DYNAMICS, LLC (Indiana, formed Oct 2026). His book *The Massive AI Manual* and hub site dylanasdale.github.io explain AI "like a friend would": plain English, step by step, never condescending.

LLC focus: beginner-friendly AI education, books and guides, and practical tools that the LLC can publish or sell. He wants:
- Substantive beginner manuals: AI tools, agents/MCP, local AI, free AI coding, GitHub, automation, privacy
- Open-source apps and templates: prompt tools, local-LLM utilities, MCP servers, agent skills
- Small-business and author tools: KDP/book publishing, marketing, reselling (eBay/Amazon), bookkeeping
- Accessible life-admin helpers: paperwork organizers, budgeting, low-energy productivity (ADHD-friendly)
- Healthcare-worker AI aids (education only, never medical advice)
- Fun extras: gaming (FFXIV) and chess tools

Style: clear, warm, polished, tested, local-first, no secrets or personal data.

Use `Copyright (c) 2026 Asdale Dynamics, LLC` in LICENSE files and credit Asdale Dynamics, LLC in READMEs.