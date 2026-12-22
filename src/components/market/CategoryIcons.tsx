import goldBars from "@/assets/gold-bars.png.asset.json";
import type { Category } from "@/lib/market-data";

import { InstrumentIcon } from "./InstrumentIcon";

function GridDots() {
  return (
    <svg viewBox="0 0 30 30" className="size-30" aria-hidden="true" fill="currentColor">
      {[5, 15, 25].map((y) => [5, 15, 25].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3.6" />))}
    </svg>
  );
}

function ForexBars() {
  return (
    <svg viewBox="0 0 36 36" className="size-36" aria-hidden="true">
      <rect x="2" y="20" width="7" height="14" rx="1.5" className="fill-info" />
      <rect x="12" y="13" width="7" height="21" rx="1.5" className="fill-soft" />
      <rect x="22" y="5" width="7" height="29" rx="1.5" className="fill-foreground" />
      <path d="M3 15 12 8l6 3 12-9" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="stroke-info" />
    </svg>
  );
}

function IndexChart() {
  return (
    <svg viewBox="0 0 38 34" className="h-34 w-38" aria-hidden="true">
      <path d="M2 32 2 22 11 12l7 7 9-11 9 6v18Z" className="fill-info" opacity="0.75" />
      <path d="M3 17 11 8l7 7 12-12" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-foreground" />
      <path d="M24 3h7v7" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-foreground" />
    </svg>
  );
}

export function CategoryIcon({ category }: { category: Category }) {
  switch (category) {
    case "all":
      return <GridDots />;
    case "forex":
      return <ForexBars />;
    case "metals":
      return <img src={goldBars.url} alt="" className="size-40 object-contain" draggable={false} />;
    case "indices":
      return <IndexChart />;
    case "crypto":
      return <InstrumentIcon kind="btc" className="size-36" />;
  }
}
