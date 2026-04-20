import OpenAI from "openai";
import type { Article, Cluster } from "./types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Cosine similarity threshold for "same story". Tuned empirically.
// text-embedding-3-small typically gives 0.55+ for same-event headlines.
const SIMILARITY_THRESHOLD = 0.55;
const MIN_OUTLETS_FOR_STORY = 2; // must appear in at least 2 outlets

function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function mean(vectors: number[][]): number[] {
  const dim = vectors[0].length;
  const out = new Array(dim).fill(0);
  for (const v of vectors) for (let i = 0; i < dim; i++) out[i] += v[i];
  for (let i = 0; i < dim; i++) out[i] /= vectors.length;
  return out;
}

async function embedBatch(texts: string[]): Promise<number[][]> {
  // OpenAI accepts up to 2048 inputs per call; we'll be well under.
  const resp = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: texts,
  });
  return resp.data.map((d) => d.embedding);
}

export async function clusterArticles(articles: Article[]): Promise<Cluster[]> {
  if (articles.length === 0) return [];

  // Embed title + first sentence of description for better signal
  const texts = articles.map((a) => {
    const desc = a.description.split(/[.!?]/)[0] ?? "";
    return `${a.title}. ${desc}`.slice(0, 500);
  });

  console.log(`[cluster] Embedding ${texts.length} articles...`);
  const embeddings = await embedBatch(texts);

  // Greedy single-link clustering
  const clusters: Cluster[] = [];

  for (let i = 0; i < articles.length; i++) {
    const article = articles[i];
    const vec = embeddings[i];

    // Find the best existing cluster
    let best: { cluster: Cluster; sim: number } | null = null;
    for (const c of clusters) {
      const sim = cosine(vec, c.centroid);
      if (sim > SIMILARITY_THRESHOLD && (!best || sim > best.sim)) {
        best = { cluster: c, sim };
      }
    }

    if (best) {
      best.cluster.articles.push(article);
      // Update centroid as running mean
      const allVecs = best.cluster.articles.map((a) => {
        const idx = articles.indexOf(a);
        return embeddings[idx];
      });
      best.cluster.centroid = mean(allVecs);
    } else {
      clusters.push({
        id: `c-${clusters.length}`,
        articles: [article],
        centroid: vec,
      });
    }
  }

  // Keep only clusters with coverage from multiple distinct outlets
  const filtered = clusters.filter((c) => {
    const outlets = new Set(c.articles.map((a) => a.outletId));
    return outlets.size >= MIN_OUTLETS_FOR_STORY;
  });

  // Sort by outlet count (most-covered = likely most important)
  filtered.sort((a, b) => {
    const outletsA = new Set(a.articles.map((x) => x.outletId)).size;
    const outletsB = new Set(b.articles.map((x) => x.outletId)).size;
    return outletsB - outletsA;
  });

  console.log(
    `[cluster] ${clusters.length} raw clusters → ${filtered.length} multi-outlet stories`
  );

  return filtered.slice(0, 10);
}
