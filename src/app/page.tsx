import { SearchPage } from "@/components/search/search-page";
import { propertyService } from "@/server/services/property.service";
import { propertySearchSchema } from "@/server/dto/property.dto";
import type { SearchResult } from "@/server/services/property.service";

// Reads from MongoDB per request — never statically prerendered.
export const dynamic = "force-dynamic";

const EMPTY: SearchResult = {
  items: [],
  total: 0,
  page: 1,
  pages: 1,
  limit: 12,
};

export default async function Home() {
  let initial: SearchResult = EMPTY;
  try {
    initial = await propertyService.search(propertySearchSchema.parse({}));
  } catch (err) {
    // DB unreachable (e.g. cold start) — render the shell; the client retries.
    console.error("Initial search failed:", err);
  }

  return <SearchPage initial={initial} />;
}
