import { Link } from "@tanstack/react-router";
import { BarChart3, ChevronDown, ChevronRight, ChevronUp, ChevronsUpDown, Search, X } from "lucide-react";
import type { CSSProperties } from "react";

import background from "@/assets/market-background.png";
import {
  CATEGORIES,
  INSTRUMENTS,
  MARKET_OVERVIEW,
  applyQuotes,
  formatChange,
  selectInstruments,
  type Category,
  type QuotedInstrument,
  type QuoteMap,
  type SortDirection,
} from "@/lib/market-data";
import { cn } from "@/lib/utils";

import { CategoryIcon } from "./CategoryIcons";
import { InstrumentIcon } from "./InstrumentIcon";
import { Sparkline } from "./Sparkline";

const CATEGORY_LABELS: Record<Category, string> = {
  all: "All",
  forex: "Forex",
  metals: "Metals",
  indices: "Indices",
  crypto: "Crypto",
};

// The screen is laid out on an 851-unit-wide artboard that scales with the column width.
const ARTBOARD = { "--spacing": "calc(100cqw / 851)" } as CSSProperties;

function nextSort(sort: SortDirection | undefined): SortDirection | undefined {
  if (sort === undefined) return "desc";
  return sort === "desc" ? "asc" : undefined;
}

function ChangeBadge({ change }: { change: number | null }) {
  const up = change === null || change >= 0;
  return (
    <span
      className={cn(
        "flex h-50 w-139 shrink-0 items-center justify-center gap-8 rounded-full fs-25 font-semibold text-foreground tabular-nums",
        up ? "badge-up" : "badge-down",
      )}
    >
      {change !== null && (
        <svg viewBox="0 0 16 14" className={cn("h-14 w-16 fill-current", !up && "rotate-180")} aria-hidden="true">
          <path d="M8 0 16 14H0Z" />
        </svg>
      )}
      {formatChange(change)}
    </span>
  );
}

function InstrumentRow({ item }: { item: QuotedInstrument }) {
  return (
    <li className="glass-panel flex min-h-100 items-center rad-30 py-12 pr-14 pl-22">
      <InstrumentIcon kind={item.icon} className={item.icon === "gold" || item.icon === "silver" || item.icon === "eth" ? "size-74 -mx-2" : "size-70"} />
      <div className="ml-29 w-186 min-w-0 shrink-0">
        <h2 className="fs-27 leading-[1.2] font-bold tracking-tight">{item.symbol}</h2>
        <p className="mt-3 fs-20 leading-[1.18] tracking-tight text-muted-foreground">{item.name}</p>
      </div>
      <div className="ml-8">
        <Sparkline seed={item.symbol} tone={item.tone} />
      </div>
      <p className="min-w-0 flex-1 text-right fs-27 font-semibold tracking-tight whitespace-nowrap">
        {item.price}
      </p>
      <div className="ml-26">
        <ChangeBadge change={item.change} />
      </div>
      <ChevronRight className="ml-8 size-36 shrink-0 text-foreground" strokeWidth={2.6} aria-hidden="true" />
    </li>
  );
}

export function MarketScreen({
  category,
  query,
  sort,
  quotes,
  onQueryChange,
}: {
  category: Category;
  query: string;
  sort: SortDirection | undefined;
  quotes: QuoteMap;
  onQueryChange: (value: string) => void;
}) {
  const rows = selectInstruments(applyQuotes(INSTRUMENTS, quotes), { category, query, sort });
  const SortIcon = sort === "desc" ? ChevronDown : sort === "asc" ? ChevronUp : ChevronsUpDown;

  return (
    <div className="flex min-h-screen justify-center bg-background">
      <div className="@container w-full max-w-[30rem]">
        <main style={ARTBOARD} className="relative isolate min-h-screen overflow-hidden bg-background px-21 pb-20">
          {/* The artwork is pinned to the top and to the bottom, so its globe and waves keep their shape on any screen height. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <img
              src={background}
              alt=""
              fetchPriority="high"
              className="absolute inset-x-0 top-0 w-full [mask-image:linear-gradient(to_bottom,black_38%,transparent_52%)]"
            />
            <img
              src={background}
              alt=""
              className="absolute inset-x-0 bottom-0 w-full [mask-image:linear-gradient(to_bottom,transparent_62%,black_78%)]"
            />
          </div>
          <header className="px-17 pt-52">
            <h1 className="fs-68 leading-none font-extrabold tracking-tight [text-shadow:0_0_calc(var(--spacing)*24)_var(--info)]">
              Market
            </h1>
            <p className="mt-14 fs-26 leading-[1.2] font-medium text-soft">Real-Time Market Quotes</p>
          </header>

          <label className="glass-panel mx-5 mt-31 flex h-74 items-center gap-18 rounded-full pr-20 pl-26 focus-within:border-ring">
            <Search className="size-40 shrink-0 text-soft" strokeWidth={2.4} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search symbol..."
              aria-label="Search symbol"
              autoComplete="off"
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent fs-24 text-foreground outline-hidden placeholder:text-soft [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                aria-label="Clear search"
                className="flex size-44 shrink-0 items-center justify-center rounded-full text-soft hover:text-foreground"
              >
                <X className="size-28" aria-hidden="true" />
              </button>
            )}
          </label>

          <nav aria-label="Categories" className="mx-5 mt-26 flex gap-12">
            {CATEGORIES.map((c) => {
              const active = c === category;
              return (
                <Link
                  key={c}
                  to="/"
                  search={(prev) => {
                    const { cat: _cat, ...rest } = prev;
                    return c === "all" ? rest : { ...rest, cat: c };
                  }}
                  replace
                  resetScroll={false}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "flex h-68 flex-auto items-center justify-center gap-11 rad-30 px-10 fs-24 font-medium whitespace-nowrap transition-[filter] hover:brightness-125",
                    active ? "chip-gold font-semibold" : "glass-panel text-foreground",
                  )}
                >
                  <CategoryIcon category={c} />
                  {CATEGORY_LABELS[c]}
                </Link>
              );
            })}
          </nav>

          <section aria-label="Quotes" className="mt-31">
            <div className="header-panel flex h-71 items-center rad-20 pr-34 pl-26 fs-25 font-medium text-soft">
              <span className="flex-1">Symbol</span>
              <span className="mr-143">Price</span>
              <Link
                to="/"
                search={(prev) => {
                  const { sort: _sort, ...rest } = prev;
                  const value = nextSort(sort);
                  return value ? { ...rest, sort: value } : rest;
                }}
                replace
                resetScroll={false}
                aria-label={
                  sort === "desc"
                    ? "Change, sorted high to low"
                    : sort === "asc"
                      ? "Change, sorted low to high"
                      : "Sort by change"
                }
                className={cn("flex items-center gap-12 hover:text-foreground", sort && "text-foreground")}
              >
                Change
                <SortIcon className="size-36" strokeWidth={2.6} aria-hidden="true" />
              </Link>
            </div>

            {rows.length > 0 ? (
              <ul className="mt-4 flex flex-col gap-3">
                {rows.map((item) => (
                  <InstrumentRow key={item.symbol} item={item} />
                ))}
              </ul>
            ) : (
              <div className="glass-panel mt-4 flex flex-col items-center rad-30 px-40 py-70 text-center">
                <Search className="size-64 text-soft" aria-hidden="true" />
                <p className="mt-20 fs-28 font-semibold">No symbols found</p>
                <p className="mt-8 fs-22 text-muted-foreground">Try another name or pick a different category.</p>
                <Link to="/" replace resetScroll={false} className="chip-gold mt-28 flex h-60 items-center rounded-full px-36 fs-23 font-semibold">
                  Show all symbols
                </Link>
              </div>
            )}
          </section>

          <section aria-labelledby="overview-title" className="overview-panel mt-22 rad-38 px-24 pt-10 pb-8">
            <div className="flex items-center">
              <BarChart3 className="size-34 text-gold" strokeWidth={3.4} aria-hidden="true" />
              <h2 id="overview-title" className="ml-10 flex-1 fs-26 font-semibold tracking-tight">
                Market Overview
              </h2>
              <span className="flex items-center gap-6 fs-22 font-medium text-info">
                More Details
                <ChevronRight className="size-30" strokeWidth={2.6} aria-hidden="true" />
              </span>
            </div>
            <dl className="mt-2 grid grid-cols-4 divide-x divide-border">
              {MARKET_OVERVIEW.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center">
                  <dt className="fs-20 leading-[1.3] text-muted-foreground">{stat.label}</dt>
                  <dd className="flex flex-col items-center">
                    <span className="fs-36 leading-[1.1] font-bold">{stat.count}</span>
                    <span className="fs-20 leading-[1.3] text-muted-foreground">{stat.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </main>
      </div>
    </div>
  );
}
