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
  /** Decimals shown in the price. */
  decimals: number;
  /** Whether the price shows thousands separators. */
  grouped: boolean;
  /** Colour of the mini chart. */
  tone: "blue" | "gold";
}

/** A live quote: last price and daily change in percent. */
export interface Quote {
  price: number;
  change: number;
}
export type QuoteMap = Partial<Record<string, Quote>>;

/** An instrument joined with its live quote; both are placeholders until a quote arrives. */
export interface QuotedInstrument extends Instrument {
  price: string;
  change: number | null;
}

export const INSTRUMENTS: readonly Instrument[] = [
  { symbol: "EURUSD", name: "Euro vs US Dollar", category: "forex", icon: "eu", decimals: 5, grouped: false, tone: "blue" },
  { symbol: "GBPUSD", name: "Great Britain Pound vs US Dollar", category: "forex", icon: "gb", decimals: 5, grouped: false, tone: "blue" },
  { symbol: "USDJPY", name: "US Dollar vs Japanese Yen", category: "forex", icon: "us", decimals: 3, grouped: false, tone: "gold" },
  { symbol: "XAUUSD", name: "Gold vs US Dollar", category: "metals", icon: "gold", decimals: 2, grouped: false, tone: "blue" },
  { symbol: "XAGUSD", name: "Silver vs US Dollar", category: "metals", icon: "silver", decimals: 3, grouped: false, tone: "blue" },
  { symbol: "BTCUSD", name: "Bitcoin vs US Dollar", category: "crypto", icon: "btc", decimals: 2, grouped: true, tone: "gold" },
  { symbol: "ETHUSD", name: "Ethereum vs US Dollar", category: "crypto", icon: "eth", decimals: 2, grouped: true, tone: "blue" },
  { symbol: "USDCAD", name: "US Dollar vs Canadian Dollar", category: "forex", icon: "us", decimals: 5, grouped: false, tone: "blue" },
  { symbol: "US30", name: "Dow Jones Industrial Average", category: "indices", icon: "us", decimals: 2, grouped: true, tone: "blue" },
  { symbol: "GER40", name: "Germany 40 Index", category: "indices", icon: "de", decimals: 2, grouped: true, tone: "gold" },
];

export const NO_VALUE = "—";

/** Locale-independent, so the server and the browser print the same text. */
export function formatPrice(value: number, decimals: number, grouped: boolean): string {
  const fixed = value.toFixed(decimals);
  if (!grouped) return fixed;
  const [whole = "", fraction] = fixed.split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return fraction === undefined ? withCommas : `${withCommas}.${fraction}`;
}

export function applyQuotes(list: readonly Instrument[], quotes: QuoteMap): QuotedInstrument[] {
  return list.map((item) => {
    const quote = quotes[item.symbol];
    return {
      ...item,
      price: quote ? formatPrice(quote.price, item.decimals, item.grouped) : NO_VALUE,
      change: quote ? quote.change : null,
    };
  });
}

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

export function selectInstruments<T extends { symbol: string; name: string; category: InstrumentCategory; change: number | null }>(
  list: readonly T[],
  opts: { category: Category; query: string; sort?: SortDirection | undefined },
): T[] {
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
    // Symbols without a quote yet always go last.
    out.sort((a, b) => {
      if (a.change === null || b.change === null) return Number(a.change === null) - Number(b.change === null);
      return (a.change - b.change) * dir;
    });
  }
  return out;
}

export function formatChange(change: number | null): string {
  if (change === null) return NO_VALUE;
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
