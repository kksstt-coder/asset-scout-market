import { z } from "zod";

import type { Quote, QuoteMap } from "./market-data";

// Daily quotes (last price, previous close) for every symbol, in one request.
const DAILY_FEED = "https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol";
const DAILY_CODES: Record<string, string> = {
  EURUSD: "EUR=",
  GBPUSD: "GBP=",
  USDJPY: "JPY=",
  USDCAD: "CAD=",
  XAUUSD: "XAU=",
  XAGUSD: "XAG=",
  BTCUSD: "BTC.CM=",
  ETHUSD: "ETH.CM=",
  US30: ".DJI",
  GER40: ".GDAXI",
};

// Tick-level bid/ask for the currency pairs, which the daily feed rounds to four decimals.
const TICK_FEED = "https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument";
const TICK_PAIRS: Record<string, string> = {
  EURUSD: "EUR/USD",
  GBPUSD: "GBP/USD",
  USDJPY: "USD/JPY",
  USDCAD: "USD/CAD",
};

const TIMEOUT_MS = 6000;
const USER_AGENT = "Mozilla/5.0 (compatible; MarketQuotes/1.0)";

const dailySchema = z.object({
  FormattedQuoteResult: z.object({
    FormattedQuote: z.array(
      z.object({
        symbol: z.string(),
        last: z.string().optional(),
        previous_day_closing: z.string().optional(),
        change_pct: z.string().optional(),
      }),
    ),
  }),
});

const tickSchema = z
  .array(
    z.object({
      spreadProfilePrices: z.array(z.object({ bid: z.number(), ask: z.number() })).min(1),
    }),
  )
  .min(1);

export interface DailyRow {
  last?: string | undefined;
  previousClose?: string | undefined;
  changePct?: string | undefined;
}

/** "49,799.83" -> 49799.83, "+0.45%" -> 0.45; undefined when it is not a number. */
export function parseNumber(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const value = Number(text.replace(/[,%+\s]/g, ""));
  return Number.isFinite(value) ? value : undefined;
}

/**
 * The price is the live tick when there is one, else the daily feed's last price.
 * The change is measured from the previous close, falling back to the feed's own percentage.
 */
export function buildQuote(row: DailyRow | undefined, live: number | undefined): Quote | undefined {
  const price = live ?? parseNumber(row?.last);
  if (price === undefined || price <= 0) return undefined;
  const previousClose = parseNumber(row?.previousClose);
  const change =
    previousClose !== undefined && previousClose > 0
      ? ((price - previousClose) / previousClose) * 100
      : parseNumber(row?.changePct);
  if (change === undefined) return undefined;
  return { price, change };
}

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: "application/json", "user-agent": USER_AGENT },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Quote feed answered ${response.status}`);
  return response.json();
}

async function loadDaily(): Promise<Record<string, DailyRow>> {
  const params = new URLSearchParams({
    symbols: Object.values(DAILY_CODES).join("|"),
    requestMethod: "itv",
    noform: "1",
    output: "json",
  });
  const parsed = dailySchema.parse(await getJson(`${DAILY_FEED}?${params.toString()}`));
  const rows: Record<string, DailyRow> = {};
  for (const row of parsed.FormattedQuoteResult.FormattedQuote) {
    rows[row.symbol] = { last: row.last, previousClose: row.previous_day_closing, changePct: row.change_pct };
  }
  return rows;
}

async function loadTick(pair: string): Promise<number> {
  const parsed = tickSchema.parse(await getJson(`${TICK_FEED}/${pair}`));
  const quote = parsed[0]?.spreadProfilePrices[0];
  if (!quote) throw new Error("Empty tick");
  return (quote.bid + quote.ask) / 2;
}

/** Never throws: a symbol whose feeds fail is simply missing from the result. */
export async function loadQuotes(): Promise<QuoteMap> {
  const tickSymbols = Object.keys(TICK_PAIRS);
  // Five requests in total, under the six the runtime allows at once.
  const [daily, ...ticks] = await Promise.allSettled([
    loadDaily(),
    ...tickSymbols.map((symbol) => loadTick(TICK_PAIRS[symbol] ?? "")),
  ]);
  if (daily.status === "rejected") console.error("Daily quote feed failed", daily.reason);
  const rows = daily.status === "fulfilled" ? daily.value : {};

  const quotes: QuoteMap = {};
  for (const [symbol, code] of Object.entries(DAILY_CODES)) {
    const tick = ticks[tickSymbols.indexOf(symbol)];
    const quote = buildQuote(rows[code], tick?.status === "fulfilled" ? tick.value : undefined);
    if (quote) quotes[symbol] = quote;
  }
  return quotes;
}
