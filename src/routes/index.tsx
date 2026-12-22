import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import { MarketScreen } from "@/components/market/MarketScreen";
import { parseCategory, parseSort, type QuoteMap } from "@/lib/market-data";
import { getQuotes } from "@/lib/quotes.functions";

const REFRESH_MS = 5000;
const NO_QUOTES: QuoteMap = {};

interface MarketSearch {
  q?: string;
  cat?: string;
  sort?: string;
}

function text(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): MarketSearch => {
    const q = text(search["q"]).slice(0, 40);
    const cat = text(search["cat"]);
    const sort = text(search["sort"]);
    return { ...(q ? { q } : {}), ...(cat ? { cat } : {}), ...(sort ? { sort } : {}) };
  },
  head: () => ({
    meta: [
      { title: "Market — Real-Time Market Quotes" },
      {
        name: "description",
        content: "Forex, metals, indices and crypto quotes in one market watchlist with search, categories and sorting.",
      },
      { property: "og:title", content: "Market — Real-Time Market Quotes" },
      {
        property: "og:description",
        content: "Forex, metals, indices and crypto quotes in one market watchlist with search, categories and sorting.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  // A failed first load still renders the screen; the browser keeps retrying.
  loader: async (): Promise<QuoteMap> => {
    try {
      return await getQuotes();
    } catch {
      return NO_QUOTES;
    }
  },
  staleTime: 60_000,
  errorComponent: () => <MarketScreen category="all" query="" sort={undefined} quotes={NO_QUOTES} onQueryChange={() => {}} />,
  notFoundComponent: () => <MarketScreen category="all" query="" sort={undefined} quotes={NO_QUOTES} onQueryChange={() => {}} />,
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const initialQuotes = Route.useLoaderData();
  const fetchQuotes = useServerFn(getQuotes);
  const { data: quotes } = useQuery({
    queryKey: ["quotes"],
    queryFn: async () => {
      const next = await fetchQuotes();
      // An empty answer means the feed is down: keep showing the last prices.
      if (Object.keys(next).length === 0) throw new Error("No quotes");
      return next;
    },
    initialData: initialQuotes,
    refetchInterval: REFRESH_MS,
    retry: false,
  });

  return (
    <MarketScreen
      category={parseCategory(search.cat)}
      query={search.q ?? ""}
      sort={parseSort(search.sort)}
      quotes={quotes}
      onQueryChange={(value) => {
        void navigate({
          to: ".",
          search: (prev) => {
            const { q: _q, ...rest } = prev;
            return value ? { ...rest, q: value } : rest;
          },
          replace: true,
          resetScroll: false,
        });
      }}
    />
  );
}
