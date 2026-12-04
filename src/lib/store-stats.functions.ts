import { createServerFn } from "@tanstack/react-start";
import { fetchStoreStats } from "./store-stats.server";

export const getStats = createServerFn({ method: "GET" }).handler(fetchStoreStats);
