[README.md](https://github.com/user-attachments/files/27475172/README.md)
# Credit Intelligence

A receivables intelligence platform that classifies counterparties by credit risk profile and surfaces an AI credit officer for tactical recommendations on each account.

Built as a working demonstration of how AI advisory layers can be integrated into traditional financial workflows. The platform takes raw receivables data — the kind of CSV that lives on every credit officer's laptop — and produces a structured view of the book: classification by risk profile, weighted scores, concentration analysis, and per-counterparty recommendations.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/YOUR-USERNAME/credit-intelligence)

---

## What it does

The platform ingests an aging receivables breakdown and assigns each counterparty to one of eight credit-risk classifications, calibrated on the same logic used internally by credit risk teams:

| Classification | Definition |
| --- | --- |
| **Prime** | Current performer. All exposure within 60 days. |
| **Standard** | Performing within terms. Minor aging only. |
| **Extended** | Habitually past due. Pays without escalation. |
| **Watch** | Material exposure with deteriorating profile. |
| **Disputed** | Mid-aged balance. Likely commercial dispute. |
| **Impaired** | Non-performing. No recent activity. |
| **Loss** | Aged beyond five years. Recovery unlikely. |
| **Terminated** | Single-engagement, dormant balance. |

Each classification carries a defined playbook — the standard set of actions a credit team would take. The platform surfaces these actions inline on each counterparty page.

## Features

- **Portfolio overview** — total exposure, weighted reliability score, weighted DSO, and the proportion of the book sitting in distressed versus performing classifications.
- **Counterparty book** — searchable, filterable, sortable list of every account on the book, with inline aging-profile sparklines.
- **Counterparty detail** — full case file: classification rationale, aging fingerprint chart, recommended action playbook, and a dedicated AI credit officer panel.
- **The Credit Officer** — an AI advisor that consumes the case file automatically and answers questions about credit decisions, recovery tactics, IFRS 9 expected credit loss provisioning, and recommended written communications. Powered by Anthropic's Claude via a Netlify serverless function (with a smart fallback if no API key is configured).
- **Concentration map** — treemap visualisation of the entire book, sized by exposure and coloured by classification.
- **Leaderboards** — exposure and risk distribution across account managers, desks, and counterparty groups.
- **Watchlist** — star any counterparty for active monitoring; persists across sessions.
- **Add counterparty** — manual entry with live classification preview, or bulk CSV upload.
- **Command palette** — `⌘K` / `Ctrl+K` to jump to any view or counterparty.
- **Dark mode** — full theme toggle, persisted across sessions.
- **Print / Export** — clean print-styled customer detail page for PDF export.

## Tech stack

- React 18 with Vite
- Pure CSS-in-JS (no Tailwind, no styling framework — every visual decision is in the code)
- Netlify Functions for the AI advisor (Anthropic API proxy)
- `localStorage` for client-side persistence

## Getting started

### Run locally

```bash
git clone https://github.com/YOUR-USERNAME/credit-intelligence.git
cd credit-intelligence
npm install
npm run dev
```

The app will start at `http://localhost:5173`. The passcode is `1234`.

The Credit Officer will run in **demo fallback mode** locally — meaning it generates classification-aware responses without calling an external API. To enable live Claude responses locally, run via Netlify CLI:

```bash
npm install -g netlify-cli
netlify dev
```

…and set `ANTHROPIC_API_KEY` in a `.env` file at the project root.

### Deploy to Netlify

1. Click the **Deploy to Netlify** button at the top of this README, or fork this repo and connect it to a new Netlify site.
2. Once deployed, go to **Site settings → Environment variables** and add:
   - `ANTHROPIC_API_KEY` — your API key from [console.anthropic.com](https://console.anthropic.com)
3. The Credit Officer will now use real Anthropic API calls for every conversation.

If `ANTHROPIC_API_KEY` is not set, the app falls back to its built-in demo response generator. Both modes are fully functional — you can ship a working demo without configuring any API access.

## CSV import format

The bulk-import feature accepts CSVs with the following columns. Header order does not matter; missing columns are treated as zero.

```
name,group,manager,bu,projects,0-30,31-60,61-90,91-180,181-365,1-2 Years,2-3 Years,3-4 Years,4-5 Years,Above 5 Years
APEX HOLDINGS,CORPORATE,J. SMITH,DESK NORTH,3,250000,180000,0,0,0,0,0,0,0,0
```

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                       Browser (React SPA)                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  App.jsx                                              │   │
│  │  ├── Lock screen                                      │   │
│  │  ├── Overview / Book / Detail / Concentration         │   │
│  │  ├── Leaderboards / Watchlist / Add                   │   │
│  │  └── Command palette                                  │   │
│  └────────────────────────┬─────────────────────────────┘   │
│                           │                                  │
│  ┌────────────────────────▼─────────────────────────────┐   │
│  │  Credit Officer panel                                 │   │
│  │  Builds case file, posts to /api/credit-officer      │   │
│  │  Falls back to local demo response on failure         │   │
│  └────────────────────────┬─────────────────────────────┘   │
└─────────────────────────────┼─────────────────────────────────┘
                              │
                              ▼  /api/credit-officer
┌──────────────────────────────────────────────────────────────┐
│           Netlify Function (serverless, 125k free)           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Reads ANTHROPIC_API_KEY from env (never in client)  │   │
│  │  Forwards { system, messages } to Anthropic API      │   │
│  │  Returns { reply } to the browser                    │   │
│  └────────────────────────┬─────────────────────────────┘   │
└─────────────────────────────┼─────────────────────────────────┘
                              │
                              ▼
                     Anthropic Messages API
                     model: claude-sonnet-4
```

## Data

The seed data (`src/seed.json`) contains 50 fully fabricated counterparties. Names, account managers, desk codes, and aging breakdowns are invented. The dataset is constructed to exhibit each of the eight credit-risk classifications in proportions roughly representative of a real receivables book.

## Design

The visual language is a hybrid of Mercury's restrained banking aesthetic and Ramp's confident data hierarchy. Indigo ink (`#1E2A78`) serves as the single signature accent; status colors (forest, amber, crimson) are used only to encode credit performance.

Typography pairs Newsreader (serif headlines and key figures) with Inter (UI body) and JetBrains Mono (numerical data). The serif accents are deliberate — they introduce the gravitas associated with private banking documentation while keeping the underlying interface modern.

## License

MIT.
