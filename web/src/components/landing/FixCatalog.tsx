"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type {
  FrameworkFilter,
  FrameworkFilterId,
  SolutionPreview,
} from "@/lib/types";
import { FixExplorer } from "./FixExplorer";
import { FixSearchProvider } from "./FixSearchContext";

interface Props {
  fixes: SolutionPreview[];
  filters: FrameworkFilter[];
}

/** Starts the list from `?q=` and `?framework=`, as linked from the landing page. */
function FromUrl({ fixes, filters }: Props) {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const framework = params.get("framework");
  const initialFilter: FrameworkFilterId =
    filters.find((item) => item.id === framework)?.id ?? "all";

  return (
    // Keyed so that following a link with a different search starts afresh.
    <FixSearchProvider key={`${query}|${initialFilter}`} initialQuery={query}>
      <FixExplorer fixes={fixes} filters={filters} initialFilter={initialFilter} />
    </FixSearchProvider>
  );
}

/**
 * The full fix list for `/fixes`.
 *
 * The URL's search is only known at request time, so the prerendered page
 * holds the unfiltered list (which is also what search engines read) and the
 * browser applies the search from the URL.
 */
export function FixCatalog(props: Props) {
  return (
    <Suspense
      fallback={
        <FixSearchProvider>
          <FixExplorer {...props} />
        </FixSearchProvider>
      }
    >
      <FromUrl {...props} />
    </Suspense>
  );
}
