# AI Radar

One bilingual (EN/ID) site over four self-updating trackers: new arXiv papers, new Hugging Face models, LMArena leaderboards and trending AI repositories, plus a weekly brief.

## How it works

```
4 tracker repos ──► scripts/build-data.ts ──► public/data/*.json ──► static Next.js pages
                └─► scripts/make-brief.ts ──► briefs/YYYY-Www.json
```

The tracker repos are only read. If a source is unreachable, cut off, shrinks, or holds invalid values, the build fails and the previous deployment stays up.

## The weekly brief

Counts are computed in code. A language model only writes the narrative, and a draft is published only if:

- every section cites items that exist in that week's data,
- it contains no links of its own,
- every number written in digits appears in a cited item or is a date of that week (numbers spelled out as words are not checked),
- both languages are present.

After two rejected drafts, or without an API key, a labelled template with counts only is published. These checks limit invented facts; they do not prove that each sentence is correct, so the cited sources are shown next to the text.

## Run it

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
