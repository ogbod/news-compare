import { fetchAllFeeds } from "./fetch-feeds";
import { clusterArticles } from "./cluster";
import { analyzeAllClusters } from "./analyze";
import { saveSnapshot } from "./store";
import type { FeedSnapshot } from "./types";

export async function runPipeline(): Promise<FeedSnapshot> {
  const started = Date.now();
  console.log("[pipeline] Starting at", new Date().toISOString());

  const articles = await fetchAllFeeds();
  const clusters = await clusterArticles(articles);
  const stories = await analyzeAllClusters(clusters);

  const snapshot: FeedSnapshot = {
    generatedAt: new Date().toISOString(),
    stories,
  };

  await saveSnapshot(snapshot);

  const elapsed = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`[pipeline] Done in ${elapsed}s — ${stories.length} stories`);

  return snapshot;
}
