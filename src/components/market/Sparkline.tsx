import { useId, useMemo } from "react";

import { sparklinePoints } from "@/lib/market-data";
import { cn } from "@/lib/utils";

export function Sparkline({ seed, tone }: { seed: string; tone: "blue" | "gold" }) {
  const id = useId();
  const { line, area } = useMemo(() => {
    const pts = sparklinePoints(seed);
    const path = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
    return { line: path, area: `${path} L124 60 L0 60 Z` };
  }, [seed]);

  return (
    <svg
      viewBox="0 0 124 60"
      aria-hidden="true"
      className={cn("glow-line h-60 w-124 shrink-0 overflow-visible", tone === "gold" ? "text-gold" : "text-info")}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
