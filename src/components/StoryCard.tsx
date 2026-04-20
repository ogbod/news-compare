import { getOutlet } from "@/lib/outlets";
import type { Story } from "@/lib/types";
import { BiasSpectrum } from "./BiasSpectrum";

function toneColor(tone: string): string {
  const t = tone.toLowerCase();
  if (t.includes("alarm") || t.includes("critic")) return "bg-red-50 text-red-700 border-red-200";
  if (t.includes("celebrat") || t.includes("sympath")) return "bg-green-50 text-green-700 border-green-200";
  if (t.includes("skeptic")) return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-gray-50 text-gray-700 border-gray-200";
}

export function StoryCard({ story, rank }: { story: Story; rank: number }) {
  const { framing } = story;

  return (
    <article className="bg-white border border-gray-200 rounded-lg p-6 mb-6 shadow-sm">
      <header className="mb-4">
        <div className="flex items-baseline gap-3 mb-2">
          <span className="text-3xl font-serif text-muted">{String(rank).padStart(2, "0")}</span>
          <div className="text-xs text-muted uppercase tracking-wide">
            {story.outletCount} outlets covering
          </div>
        </div>
        <h2 className="text-xl font-serif font-semibold leading-snug">{story.headline}</h2>
        <p className="text-sm text-gray-700 mt-2">{framing.summary}</p>
      </header>

      <section className="mb-5">
        <h3 className="text-xs uppercase tracking-wide text-muted mb-2">Outlet coverage</h3>
        <BiasSpectrum articles={story.articles} />
      </section>

      {framing.commonFacts.length > 0 && (
        <section className="mb-5">
          <h3 className="text-xs uppercase tracking-wide text-muted mb-2">What everyone agrees on</h3>
          <ul className="text-sm space-y-1">
            {framing.commonFacts.map((f, i) => (
              <li key={i} className="text-gray-800 before:content-['•'] before:mr-2 before:text-muted">
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}

      {framing.divergences.length > 0 && (
        <section className="mb-5">
          <h3 className="text-xs uppercase tracking-wide text-muted mb-3">How outlets differ</h3>
          <div className="space-y-3">
            {framing.divergences.map((d, i) => {
              const outlet = getOutlet(d.outletId);
              return (
                <div key={i} className="border-l-2 border-gray-200 pl-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium">{outlet?.name ?? d.outletId}</span>
                    <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-muted">
                      {outlet?.biasLabel}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border ${toneColor(d.tone)}`}>
                      {d.tone}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800">{d.angle}</p>
                  {d.loadedTerms.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {d.loadedTerms.map((t, j) => (
                        <span
                          key={j}
                          className="text-[11px] italic text-gray-600 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-100"
                        >
                          "{t}"
                        </span>
                      ))}
                    </div>
                  )}
                  {d.omissions && (
                    <p className="text-xs text-muted mt-1 italic">Omitted: {d.omissions}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mb-2">
        <h3 className="text-xs uppercase tracking-wide text-muted mb-2">Framing by political lean</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
          <div className="p-3 bg-blue-50 rounded border border-blue-100">
            <div className="text-[10px] uppercase text-blue-700 mb-1">Left</div>
            <p className="text-gray-800">{framing.biasSpread.leftView}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded border border-gray-200">
            <div className="text-[10px] uppercase text-gray-700 mb-1">Center</div>
            <p className="text-gray-800">{framing.biasSpread.centerView}</p>
          </div>
          <div className="p-3 bg-red-50 rounded border border-red-100">
            <div className="text-[10px] uppercase text-red-700 mb-1">Right</div>
            <p className="text-gray-800">{framing.biasSpread.rightView}</p>
          </div>
        </div>
      </section>

      <details className="mt-4">
        <summary className="text-xs text-muted cursor-pointer hover:text-ink">
          Source articles ({story.articles.length})
        </summary>
        <ul className="mt-2 space-y-1">
          {story.articles.map((a) => {
            const outlet = getOutlet(a.outletId);
            return (
              <li key={a.guid} className="text-xs">
                <span className="text-muted">{outlet?.name}:</span>{" "}
                <a
                  href={a.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 hover:underline"
                >
                  {a.title}
                </a>
              </li>
            );
          })}
        </ul>
      </details>
    </article>
  );
}
