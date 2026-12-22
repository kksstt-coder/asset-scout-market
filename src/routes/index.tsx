import { createFileRoute } from "@tanstack/react-router";

import { MarketScreen } from "@/components/market/MarketScreen";
import { parseCategory, parseSort } from "@/lib/market-data";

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
  component: Index,
});

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <MarketScreen
      category={parseCategory(search.cat)}
      query={search.q ?? ""}
      sort={parseSort(search.sort)}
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
