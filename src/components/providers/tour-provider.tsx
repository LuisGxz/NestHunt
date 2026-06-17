"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

export interface TourStep {
  /** Value of the target's `data-tour` attribute. */
  target: string;
  title: string;
  body: string;
  tip?: string;
}

interface TourContextValue {
  activeId: string | null;
  steps: TourStep[];
  index: number;
  start: (id: string, steps: TourStep[], opts?: { force?: boolean }) => void;
  next: () => void;
  prev: () => void;
  skip: () => void;
  hasSeen: (id: string) => boolean;
}

const TourContext = createContext<TourContextValue | null>(null);

function seenKey(id: string): string {
  return `nesthunt-tour-${id}`;
}

export function TourProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [index, setIndex] = useState(0);

  const hasSeen = useCallback((id: string) => {
    try {
      return localStorage.getItem(seenKey(id)) === "1";
    } catch {
      return false;
    }
  }, []);

  const markSeen = useCallback((id: string) => {
    try {
      localStorage.setItem(seenKey(id), "1");
    } catch {
      /* ignore */
    }
  }, []);

  const start = useCallback(
    (id: string, tourSteps: TourStep[], opts?: { force?: boolean }) => {
      if (!opts?.force && hasSeen(id)) return;
      setActiveId(id);
      setSteps(tourSteps);
      setIndex(0);
    },
    [hasSeen],
  );

  const end = useCallback(() => {
    if (activeId) markSeen(activeId);
    setActiveId(null);
    setSteps([]);
    setIndex(0);
  }, [activeId, markSeen]);

  const next = useCallback(() => {
    setIndex((i) => {
      if (i + 1 >= steps.length) {
        end();
        return i;
      }
      return i + 1;
    });
  }, [steps.length, end]);

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);
  const skip = useCallback(() => end(), [end]);

  const value = useMemo(
    () => ({ activeId, steps, index, start, next, prev, skip, hasSeen }),
    [activeId, steps, index, start, next, prev, skip, hasSeen],
  );

  return <TourContext.Provider value={value}>{children}</TourContext.Provider>;
}

export function useTour(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used within a TourProvider");
  return ctx;
}
