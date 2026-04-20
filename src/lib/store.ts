import { kv } from "@vercel/kv";
import { promises as fs } from "fs";
import path from "path";
import type { FeedSnapshot } from "./types";

// Local dev uses the filesystem. Production (Vercel) uses KV.
const USE_KV = !!process.env.KV_REST_API_URL;

const DATA_DIR = path.join(process.cwd(), ".data");
const SNAPSHOT_FILE = path.join(DATA_DIR, "snapshot.json");
const KV_KEY = "snapshot";

export async function saveSnapshot(snapshot: FeedSnapshot): Promise<void> {
  if (USE_KV) {
    await kv.set(KV_KEY, snapshot);
    console.log(`[store] Saved to KV: ${snapshot.stories.length} stories`);
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2), "utf-8");
    console.log(`[store] Saved to file: ${snapshot.stories.length} stories`);
  }
}

export async function loadSnapshot(): Promise<FeedSnapshot | null> {
  if (USE_KV) {
    return (await kv.get<FeedSnapshot>(KV_KEY)) ?? null;
  }
  try {
    const raw = await fs.readFile(SNAPSHOT_FILE, "utf-8");
    return JSON.parse(raw) as FeedSnapshot;
  } catch {
    return null;
  }
}