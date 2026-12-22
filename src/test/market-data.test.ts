import { describe, expect, it } from "vitest";
import {
  INSTRUMENTS,
  applyQuotes,
  formatChange,
  formatPrice,
  selectInstruments,
  type QuoteMap,
} from "@/lib/market-data";
import { buildQuote, parseNumber } from "@/lib/quotes.server";

const QUOTES: QuoteMap = {
  EURUSD: { price: 1.08652, change: 0.12 },
  GBPUSD: { price: 1.27421, change: 0.18 },
  USDJPY: { price: 149.32, change: -0.21 },
  XAUUSD: { price: 2643.75, change: 0.34 },
  XAGUSD: { price: 32.487, change: 0.27 },
  BTCUSD: { price: 67432.15, change: 1.25 },
  ETHUSD: { price: 3248.67, change: 1.12 },
};
const ROWS = applyQuotes(INSTRUMENTS, QUOTES);

describe("selectInstruments", () => {
  it("keeps only the chosen category", () => {
    const metals = selectInstruments(ROWS, { category: "metals", query: "" });
    expect(metals.map((i) => i.symbol)).toEqual(["XAUUSD", "XAGUSD"]);
  });

  it("searches by symbol and by name", () => {
    expect(selectInstruments(ROWS, { category: "all", query: "btc" })[0]?.symbol).toBe("BTCUSD");
    expect(selectInstruments(ROWS, { category: "all", query: "Silver" })[0]?.symbol).toBe("XAGUSD");
    expect(selectInstruments(ROWS, { category: "all", query: "zzz" })).toEqual([]);
  });

  it("sorts by change in both directions, symbols without a quote last", () => {
    const desc = selectInstruments(ROWS, { category: "all", query: "", sort: "desc" });
    const asc = selectInstruments(ROWS, { category: "all", query: "", sort: "asc" });
    expect(desc[0]?.symbol).toBe("BTCUSD");
    expect(asc[0]?.symbol).toBe("USDJPY");
    expect(desc.slice(-3).every((i) => i.change === null)).toBe(true);
    expect(asc.slice(-3).every((i) => i.change === null)).toBe(true);
  });
});

describe("live quotes", () => {
  it("prints each price with its symbol's decimals and separators", () => {
    const bySymbol = Object.fromEntries(ROWS.map((r) => [r.symbol, r.price]));
    expect(bySymbol["EURUSD"]).toBe("1.08652");
    expect(bySymbol["USDJPY"]).toBe("149.320");
    expect(bySymbol["XAUUSD"]).toBe("2643.75");
    expect(bySymbol["BTCUSD"]).toBe("67,432.15");
    expect(formatPrice(1234567.5, 2, true)).toBe("1,234,567.50");
  });

  it("shows a dash while a symbol has no quote", () => {
    const us30 = ROWS.find((r) => r.symbol === "US30");
    expect(us30?.price).toBe("—");
    expect(formatChange(us30?.change ?? null)).toBe("—");
  });

  it("reads feed numbers with separators and signs", () => {
    expect(parseNumber("49,799.83")).toBe(49799.83);
    expect(parseNumber("+0.45%")).toBe(0.45);
    expect(parseNumber("UNCH")).toBeUndefined();
  });

  it("measures the change from the previous close, using the live tick as price", () => {
    const quote = buildQuote({ last: "1.0692", previousClose: "1.0000", changePct: "-9%" }, 1.01);
    expect(quote?.price).toBe(1.01);
    expect(quote?.change).toBeCloseTo(1, 6);
    expect(buildQuote({ last: "50", changePct: "-0.50%" }, undefined)).toEqual({ price: 50, change: -0.5 });
    expect(buildQuote(undefined, undefined)).toBeUndefined();
  });
});

describe("formatChange", () => {
  it("shows a sign and two decimals", () => {
    expect(formatChange(0.12)).toBe("+0.12%");
    expect(formatChange(-0.21)).toBe("-0.21%");
  });
});
