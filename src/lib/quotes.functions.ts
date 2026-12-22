import { createServerFn } from "@tanstack/react-start";

import { loadQuotes } from "./quotes.server";

/** Live price and daily change for every symbol on the market screen. */
export const getQuotes = createServerFn({ method: "GET" }).handler(async () => loadQuotes());
