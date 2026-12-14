"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

interface FixSearchValue {
  query: string;
  setQuery: (query: string) => void;
}

const FixSearchContext = createContext<FixSearchValue | null>(null);

/**
 * Holds the search query for a fix list. On the landing page the hero search
 * box and the list below share it, so they always show the same thing.
 */
export function FixSearchProvider({
  initialQuery = "",
  children,
}: {
  initialQuery?: string;
  children: ReactNode;
}) {
  const [query, setQuery] = useState(initialQuery);
  return (
    <FixSearchContext.Provider value={{ query, setQuery }}>
      {children}
    </FixSearchContext.Provider>
  );
}

export function useFixSearch(): FixSearchValue {
  const value = useContext(FixSearchContext);
  if (!value) {
    throw new Error("useFixSearch must be used inside <FixSearchProvider>");
  }
  return value;
}
