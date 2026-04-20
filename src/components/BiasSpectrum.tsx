import { getOutlet } from "@/lib/outlets";
import type { Article } from "@/lib/types";

// Maps a bias score from [-5, 5] to a percentage [0, 100] along the spectrum
function biasToPercent(bias: number): number {
  return ((bias + 5) / 10) * 100;
}

export function BiasSpectrum({ articles }: { articles: Article[] }) {
  // Dedupe by outlet
  const outlets = Array.from(new Set(articles.map((a) => a.outletId)))
    .map((id) => getOutlet(id))
    .filter((o): o is NonNullable<typeof o> => !!o);

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-muted mb-2">
        <span>Left</span>
        <span>Center</span>
        <span>Right</span>
      </div>

      <div className="relative h-10 rounded bg-gradient-to-r from-blue-200 via-gray-200 to-red-200">
        {/* Center tick */}
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-400/60" />

        {/* Outlet markers */}
        {outlets.map((o) => (
          <div
            key={o.id}
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 group"
            style={{ left: `${biasToPercent(o.bias)}%` }}
          >
            <div className="w-3 h-3 rounded-full bg-ink border-2 border-white shadow" />
            <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition bg-ink text-paper px-1.5 py-0.5 rounded pointer-events-none z-10">
              {o.name}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 mt-6">
        {outlets.map((o) => (
          <span
            key={o.id}
            className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-700"
          >
            {o.name}
          </span>
        ))}
      </div>
    </div>
  );
}
