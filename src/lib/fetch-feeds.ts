import Parser from "rss-parser";
import { OUTLETS, type Outlet } from "./outlets";
import type { Article } from "./types";

const parser = new Parser({
  timeout: 15000,
  headers: { "User-Agent": "news-compare/0.1 (personal project)" },
});

const MAX_PER_OUTLET = 15;
const MAX_AGE_HOURS = 24; // ignore anything older than this

async function fetchOutlet(outlet: Outlet): Promise<Article[]> {
  try {
    const feed = await parser.parseURL(outlet.rssUrl);
    const cutoff = Date.now() - MAX_AGE_HOURS * 60 * 60 * 1000;

    return (feed.items ?? [])
      .filter((item) => {
        if (!item.title || !item.link) return false;
        const pub = item.isoDate ? new Date(item.isoDate).getTime() : Date.now();
        return pub >= cutoff;
      })
      .slice(0, MAX_PER_OUTLET)
      .map((item) => ({
        outletId: outlet.id,
        title: (item.title ?? "").trim(),
        link: item.link ?? "",
        description: (item.contentSnippet ?? item.content ?? "").slice(0, 500).trim(),
        pubDate: item.isoDate ?? new Date().toISOString(),
        guid: item.guid ?? item.link ?? `${outlet.id}-${item.title}`,
      }));
  } catch (err) {
    console.error(`[fetch] ${outlet.id} failed:`, (err as Error).message);
    return [];
  }
}

export async function fetchAllFeeds(): Promise<Article[]> {
  const results = await Promise.all(OUTLETS.map(fetchOutlet));
  const all = results.flat();
  console.log(
    `[fetch] Collected ${all.length} articles from ${OUTLETS.length} outlets`
  );
  return all;
}
