# News Compare

Aggregates top world stories from major news outlets, clusters the same event across outlets, and compares how each one framed it — weighted by each outlet's political lean.

## How it works

```
RSS feeds ──►  embed headlines  ──►  cluster by similarity  ──►  top 10 most-covered
   (10 outlets)      (OpenAI)            (cosine ≥ 0.55)              stories
                                                                         │
                                                                         ▼
                                                              framing analysis
                                                                  (Claude)
                                                                         │
                                                                         ▼
                                                                   snapshot.json
                                                                         │
                                                                         ▼
                                                                  Next.js page
```

## Setup

```bash
npm install
cp .env.example .env.local
# fill in OPENAI_API_KEY and ANTHROPIC_API_KEY
```

## Run locally

```bash
# Fetch + cluster + analyze, writes .data/snapshot.json
npm run fetch:local

# Start the Next.js app
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

1. Push to GitHub, import into Vercel.
2. Add `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, and `CRON_SECRET` as env vars.
3. `vercel.json` already configures the cron to hit `/api/refresh` every 12 hours.
4. **Note:** the default local storage is a JSON file, which won't persist on Vercel serverless. Swap `src/lib/store.ts` for Vercel KV or Postgres before deploying. See "Storage" below.

## Storage

`src/lib/store.ts` currently uses the local filesystem (`.data/snapshot.json`). For production on Vercel:

```bash
npm install @vercel/kv
```

Then replace `saveSnapshot` / `loadSnapshot` with `kv.set("snapshot", ...)` and `kv.get("snapshot")`. The rest of the code is unchanged.

## Outlets

Defined in `src/lib/outlets.ts`. Bias scores are from AllSides Media Bias Chart and Ad Fontes Media Bias Chart — not our judgments. Add, remove, or re-weight outlets there.

## Tuning

- **Similarity threshold** (`src/lib/cluster.ts`): 0.55 works for `text-embedding-3-small`. Raise it if you're seeing unrelated stories clustered; lower if the same story is being split.
- **Minimum outlets per story**: 2. Raise to 3+ for stricter "globally important" filtering.
- **Max per outlet**: 15. Raise for broader coverage, but embedding cost scales linearly.

## Cost estimate

At 2 refreshes/day × 10 outlets × 15 articles = 300 embeddings/day. `text-embedding-3-small` is ~$0.02 per 1M tokens; you're looking at cents per month for embeddings. Claude framing analysis is the bigger cost — ~10 stories × 2 refreshes × ~2k tokens each = roughly $1–3/month on Opus, much less on Sonnet.

## Limitations

- RSS feeds don't include article bodies — we cluster and analyze on headline + description only. For deeper analysis, fetch the full article page (adds latency, fragility).
- Bias ratings are static snapshots. Real outlets' editorial direction shifts over time.
- The framing analysis is AI-generated. Treat it as a starting point for your own judgment, not a verdict.
