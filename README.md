<div align="center">

<img src="docs/header.svg" width="100%" alt="AI Radar: new papers, models, leaderboards and trending repos in one place">

<p>
  <a href="https://cdn.jsdelivr.net/gh/arielshakaramiro/ai-radar@c3d34c76f957482255f156e7a130b31aa98bcb55/docs/demo.mp4"><img src="docs/button-demo.svg" height="48" alt="Watch the demo (0:44)"></a>&nbsp;&nbsp;
  <a href="https://ai-radar-drab.vercel.app"><img src="docs/button-live.svg" height="48" alt="Open the live site"></a>
</p>

[![ci](https://github.com/arielshakaramiro/ai-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/arielshakaramiro/ai-radar/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-App_Router-0b2b33?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-0b2b33?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-0b2b33)](LICENSE)

</div>

<br>

<a href="https://cdn.jsdelivr.net/gh/arielshakaramiro/ai-radar@c3d34c76f957482255f156e7a130b31aa98bcb55/docs/demo.mp4"><img src="docs/demo-loop.webp" width="100%" alt="Animated preview of AI Radar: overview, leaderboard, search, weekly brief and language switch"></a>

<p align="center"><sub>Silent preview. Click it, or the demo button, to watch with sound.</sub></p>

## What you can do

<table>
<tr>
<td width="50%" valign="top">
<img src="docs/papers.jpg" alt="Papers page">
<h3>Read new papers</h3>
arXiv papers with short summaries, filtered by category.
</td>
<td width="50%" valign="top">
<img src="docs/models.jpg" alt="Models page">
<h3>Scan new models</h3>
New Hugging Face models, filtered by category, task and license.
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/leaderboard.jpg" alt="Leaderboard page">
<h3>See who leads</h3>
LMArena text, vision and webdev: best rating per lab, and open-weight against proprietary over the past year.
</td>
<td width="50%" valign="top">
<img src="docs/trending.jpg" alt="Trending page">
<h3>Follow what is trending</h3>
Trending repositories with weekly topic and language charts.
</td>
</tr>
</table>

The overview shows the week's counts, the newest items and the latest brief. One search box covers papers, models and repositories, and every brief is kept in an archive with its sources.

## How it works

```mermaid
flowchart LR
  A["4 tracker repos"] --> B["build-data.ts"] --> C["public/data/*.json"] --> D["static Next.js pages"]
  A --> E["make-brief.ts"] --> F["briefs/YYYY-Www.json"] --> D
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

## For developers

<details>
<summary><b>Run it</b></summary>

Needs Node.js 22 or newer.

```bash
npm ci
npm run build   # downloads the data first
npm start
npm test
npm run e2e     # needs Google Chrome
```

</details>

<details>
<summary><b>Settings</b></summary>

| Name | Where | Purpose |
|---|---|---|
| `LLM_API_KEY` | GitHub secret | writes the brief (any OpenAI-compatible API, Groq by default) |
| `LLM_BASE_URL`, `LLM_MODEL` | GitHub variables, optional | other provider or model |
| `COMMIT_NAME`, `COMMIT_EMAIL` | GitHub variables | author of the weekly brief commit |
| `VERCEL_DEPLOY_HOOK_URL` | GitHub secret | daily rebuild |

</details>

<details>
<summary><b>Project layout</b></summary>

| Folder | Contents |
|---|---|
| `app/`, `components/` | pages and interface |
| `lib/` | parsers, search, brief logic |
| `scripts/` | data build and brief generation |
| `briefs/` | one JSON file per published week |
| `tests/` | unit tests and browser smoke tests |

</details>

## License

[MIT](LICENSE). Third-party components and fonts are listed in [ATTRIBUTION.md](ATTRIBUTION.md); React Bits components keep their own license.
