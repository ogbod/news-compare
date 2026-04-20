// Run locally with: npm run fetch:local
// Requires OPENAI_API_KEY and ANTHROPIC_API_KEY in .env.local
import { runPipeline } from "../src/lib/pipeline";

runPipeline()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
