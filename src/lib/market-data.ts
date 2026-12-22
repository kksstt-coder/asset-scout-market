export const CATEGORIES = ["all", "forex", "metals", "indices", "crypto"] as const;
export type Category = (typeof CATEGORIES)[number];
export type InstrumentCategory = Exclude<Category, "all">;
export type SortDirection = "asc" | "desc";
export type IconKind = "eu" | "gb" | "us" | "de" | "gold" | "silver" | "btc" | "eth";

export interface Instrument {
  symbol: string;
  name: string;
  category: InstrumentCategory;
  icon: IconKind;
  price: string;
  /** Daily change in percent. */
  change: number;
  /** Colour of the mini chart. */
  tone: "blue" | "gold";
}

// Sample quotes shown on the market screen.
export const INSTRUMENTS: readonly Instrument[] = [
  { symbol: "EURUSD", name: "Euro vs US Dollar", category: "forex", icon: "eu", price: "1.08652", change: 0.12, tone: "blue" },
  { symbol: "GBPUSD", name: "Great Britain Pound vs US Dollar", category: "forex", icon: "gb", price: "1.27421", change: 0.18, tone: "blue" },
  { symbol: "USDJPY", name: "US Dollar vs Japanese Yen", category: "forex", icon: "us", price: "149.320", change: -0.21, tone: "gold" },
  { symbol: "XAUUSD", name: "Gold vs US Dollar", category: "metals", icon: "gold", price: "2643.75", change: 0.34, tone: "blue" },
  { symbol: "XAGUSD", name: "Silver vs US Dollar", category: "metals", icon: "silver", price: "32.487", change: 0.27, tone: "blue" },
  { symbol: "BTCUSD", name: "Bitcoin vs US Dollar", category: "crypto", icon: "btc", price: "67,432.15", change: 1.25, tone: "gold" },
  { symbol: "ETHUSD", name: "Ethereum vs US Dollar", category: "crypto", icon: "eth", price: "3,248.67", change: 1.12, tone: "blue" },
  { symbol: "USDCAD", name: "US Dollar vs Canadian Dollar", category: "forex", icon: "us", price: "1.37260", change: -0.16, tone: "blue" },
  { symbol: "US30", name: "Dow Jones Industrial Average", category: "indices", icon: "us", price: "42,518.30", change: 0.41, tone: "blue" },
  { symbol: "GER40", name: "Germany 40 Index", category: "indices", icon: "de", price: "19,254.80", change: -0.09, tone: "gold" },
];

export const MARKET_OVERVIEW = [
  { label: "Forex", count: 62, unit: "Pairs" },
  { label: "Metals", count: 2, unit: "Symbols" },
  { label: "Indices", count: 12, unit: "Indices" },
  { label: "Crypto", count: 10, unit: "Coins" },
] as const;

export function parseCategory(value: string | undefined): Category {
  return CATEGORIES.find((c) => c === value) ?? "all";
}

export function parseSort(value: string | undefined): SortDirection | undefined {
  return value === "asc" || value === "desc" ? value : undefined;
}

export function selectInstruments(
  list: readonly Instrument[],
  opts: { category: Category; query: string; sort?: SortDirection | undefined },
): Instrument[] {
  const q = opts.query.trim().toLowerCase().replace(/[\s/]+/g, "");
  const out = list.filter((item) => {
    if (opts.category !== "all" && item.category !== opts.category) return false;
    if (!q) return true;
    return (
      item.symbol.toLowerCase().includes(q) ||
      item.name.toLowerCase().replace(/\s+/g, "").includes(q)
    );
  });
  if (opts.sort) {
    const dir = opts.sort === "asc" ? 1 : -1;
    out.sort((a, b) => (a.change - b.change) * dir);
  }
  return out;
}

export function formatChange(change: number): string {
  return `${change >= 0 ? "+" : "-"}${Math.abs(change).toFixed(2)}%`;
}

/** Deterministic rising, jagged mini-chart points in a 124x60 box. */
export function sparklinePoints(seedText: string, count = 22): Array<[number, number]> {
  let seed = 7;
  for (let i = 0; i < seedText.length; i++) seed = (seed * 31 + seedText.charCodeAt(i)) >>> 0;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const points: Array<[number, number]> = [];
  let y = 50;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    // Random walk around a rising trend line, with sharp pullbacks.
    const target = 50 - t * 40;
    const step = (next() - 0.42) * 17;
    y = y - step + (target - y) * 0.35;
    if (i === count - 1) y = Math.min(y, 7);
    y = Math.min(56, Math.max(4, y));
    points.push([Number((t * 124).toFixed(1)), Number(y.toFixed(1))]);
  }
  return points;
}
