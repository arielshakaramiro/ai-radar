# AI Radar

One bilingual (EN/ID) site over four self-updating trackers: new arXiv papers, new Hugging Face models, LMArena leaderboards and trending AI repositories, plus a weekly brief.

**Live: [ai-radar-drab.vercel.app](https://ai-radar-drab.vercel.app)**

[![ci](https://github.com/arielshakaramiro/ai-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/arielshakaramiro/ai-radar/actions/workflows/ci.yml)

https://github.com/user-attachments/assets/52d3763f-d25c-4870-b0d3-57108b516597

![Overview page](docs/home.jpg)

## Pages

| Page | What is on it |
|---|---|
| Overview | counts for the week, the latest brief, newest items from each tracker |
| Papers | arXiv papers with short summaries, filtered by category |
| Models | new Hugging Face models, filtered by category, task and license |
| Leaderboard | LMArena text, vision and webdev: best rating per lab and open-weight against proprietary over the past year |
| Trending | trending repositories, weekly topic and language charts |
| Weekly briefs | archive of every brief with its sources |

A search box in the header covers papers, models and repositories.

![Leaderboard page](docs/leaderboard.jpg)

## How it works

```
4 tracker repos ──► scripts/build-data.ts ──► public/data/*.json ──► static Next.js pages
                └─► scripts/make-brief.ts ──► briefs/YYYY-Www.json
```

Data comes from [ai-paper-digest](https://github.com/arielshakaramiro/ai-paper-digest), [hf-model-watcher](https://github.com/arielshakaramiro/hf-model-watcher), [llm-leaderboard-tracker](https://github.com/arielshakaramiro/llm-leaderboard-tracker) and [trending-ai-repos](https://github.com/arielshakaramiro/trending-ai-repos). They are only read. If a source is unreachable, cut off, shrinks, or holds invalid values, the build fails and the previous deployment stays up.

There is no database and no server code at request time. A GitHub Actions workflow rebuilds the site daily.

## The weekly brief

Counts are computed in code. A language model only writes the narrative, and a draft is published only if:

- every section cites items that exist in that week's data,
- it contains no links of its own,
- every number written in digits appears in a cited item or is a date of that week (numbers spelled out as words are not checked),
- both languages are present.

After two rejected drafts, or without an API key, a labelled template with counts only is published. These checks limit invented facts; they do not prove that each sentence is correct, so the cited sources are shown next to the text.

## Built with

Next.js (App Router), React, TypeScript, Recharts, Zod, Vitest and Playwright, hosted on Vercel.

## Run it

Needs Node.js 22 or newer.

```bash
npm ci
npm run build   # downloads the data first
npm start
npm test
npm run e2e     # needs Google Chrome
```

## Settings

| Name | Where | Purpose |
|---|---|---|
| `LLM_API_KEY` | GitHub secret | writes the brief (any OpenAI-compatible API, Groq by default) |
| `LLM_BASE_URL`, `LLM_MODEL` | GitHub variables, optional | other provider or model |
| `COMMIT_NAME`, `COMMIT_EMAIL` | GitHub variables | author of the weekly brief commit |
| `VERCEL_DEPLOY_HOOK_URL` | GitHub secret | daily rebuild |

## Project layout

| Folder | Contents |
|---|---|
| `app/`, `components/` | pages and interface |
| `lib/` | parsers, search, brief logic |
| `scripts/` | data build and brief generation |
| `briefs/` | one JSON file per published week |
| `tests/` | unit tests and browser smoke tests |

## License

[MIT](LICENSE). Third-party components and fonts are listed in [ATTRIBUTION.md](ATTRIBUTION.md); React Bits components keep their own license.
