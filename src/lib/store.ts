import { promises as fs } from "fs";
import path from "path";
import type { FeedSnapshot } from "./types";

// Local dev: store in a JSON file. In production on Vercel, swap to Vercel KV or Postgres.
// The filename lives in a .data/ dir at project root.

const DATA_DIR = path.join(process.cwd(), ".data");
const SNAPSHOT_FILE = path.join(DATA_DIR, "snapshot.json");

export async function saveSnapshot(snapshot: FeedSnapshot): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2), "utf-8");
  console.log(`[store] Saved snapshot with ${snapshot.stories.length} stories`);
}

export async function loadSnapshot(): Promise<FeedSnapshot | null> {
  try {
    const raw = await fs.readFile(SNAPSHOT_FILE, "utf-8");
    return JSON.parse(raw) as FeedSnapshot;
  } catch {
    return null;
  }
}
