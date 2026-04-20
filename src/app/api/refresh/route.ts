import { NextRequest, NextResponse } from "next/server";
import { runPipeline } from "@/lib/pipeline";

export const maxDuration = 300; // 5 minutes — pipeline can be slow

export async function GET(request: NextRequest) {
  // Protect against drive-bys: Vercel Cron sends a bearer token header
  const authHeader = request.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const snapshot = await runPipeline();
    return NextResponse.json({
      ok: true,
      storyCount: snapshot.stories.length,
      generatedAt: snapshot.generatedAt,
    });
  } catch (err) {
    console.error("[cron] Pipeline failed:", err);
    return NextResponse.json(
      { ok: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}
