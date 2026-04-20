import Anthropic from "@anthropic-ai/sdk";
import { getOutlet } from "./outlets";
import type { Cluster, FramingAnalysis, Story } from "./types";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a media analyst comparing how different news outlets cover the same event.

Given a cluster of headlines + descriptions from multiple outlets on the same story, you will produce a structured JSON analysis.

Be precise, fair, and specific. Quote or paraphrase actual word choices from the headlines/descriptions — don't invent framing that isn't there. If outlets are actually reporting the same event the same way, SAY SO — don't manufacture divergence.

Respond with valid JSON only, no preamble, no markdown fences.`;

const USER_TEMPLATE = (articlesText: string) => `Here are headlines and descriptions from multiple outlets covering the same story:

${articlesText}

Return JSON in this exact schema:
{
  "headline": "A neutral, factual one-sentence headline describing the event",
  "summary": "A 1-2 sentence neutral summary of what happened",
  "commonFacts": ["fact 1", "fact 2", "fact 3"],
  "divergences": [
    {
      "outletId": "outlet_id_here",
      "angle": "What this outlet emphasized or framed differently (1 sentence)",
      "tone": "one word: alarmed|measured|celebratory|critical|skeptical|sympathetic|neutral",
      "loadedTerms": ["specific charged words used, if any"],
      "omissions": "What key context they left out, or empty string if nothing notable"
    }
  ],
  "biasSpread": {
    "leftView": "How left-leaning outlets framed it (or 'Not enough coverage from left-leaning outlets')",
    "centerView": "How centrist outlets framed it (or similar)",
    "rightView": "How right-leaning outlets framed it (or similar)"
  }
}

Only include outlets in "divergences" that actually show a distinctive angle. If all outlets covered it identically, return an empty divergences array and note this in the summary.`;

export async function analyzeCluster(cluster: Cluster): Promise<Story | null> {
  const articlesText = cluster.articles
    .map((a) => {
      const outlet = getOutlet(a.outletId);
      return `[${a.outletId}] ${outlet?.name} (${outlet?.biasLabel}, bias=${outlet?.bias}):
  Headline: ${a.title}
  Description: ${a.description}`;
    })
    .join("\n\n");

  try {
    const response = await anthropic.messages.create({
      model: "claude-opus-4-7",
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: USER_TEMPLATE(articlesText) }],
    });

    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("");

    // Strip any accidental fences
    const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
    const parsed = JSON.parse(cleaned);

    const framing: FramingAnalysis = {
      summary: parsed.summary ?? "",
      commonFacts: parsed.commonFacts ?? [],
      divergences: parsed.divergences ?? [],
      biasSpread: parsed.biasSpread ?? { leftView: "", centerView: "", rightView: "" },
    };

    return {
      id: cluster.id,
      headline: parsed.headline ?? cluster.articles[0].title,
      outletCount: new Set(cluster.articles.map((a) => a.outletId)).size,
      articles: cluster.articles,
      framing,
      firstSeen: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
  } catch (err) {
    console.error(`[analyze] Cluster ${cluster.id} failed:`, (err as Error).message);
    return null;
  }
}

export async function analyzeAllClusters(clusters: Cluster[]): Promise<Story[]> {
  console.log(`[analyze] Analyzing ${clusters.length} clusters...`);
  // Sequential to stay under rate limits on a personal project; parallelize if needed
  const stories: Story[] = [];
  for (const cluster of clusters) {
    const story = await analyzeCluster(cluster);
    if (story) stories.push(story);
  }
  return stories;
}
