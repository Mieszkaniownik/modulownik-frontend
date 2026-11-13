import { useCallback, useEffect, useRef, useState } from "react";

interface UseInfiniteScrollOptions<T> {
  fetchFn: (cursor?: string) => Promise<{
    items: T[];
    nextCursor?: string;
    hasMore: boolean;
  }>;
  initialLoad?: boolean;
}

interface UseInfiniteScrollResult<T> {
  items: T[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: Error | null;
  loadMore: () => void;
  refresh: () => void;
  lastElementRef: (node: HTMLElement | null) => void;
}

export function useInfiniteScroll<T>({
  fetchFn,
  initialLoad = true,
}: UseInfiniteScrollOptions<T>): UseInfiniteScrollResult<T> {
  const [items, setItems] = useState<T[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(initialLoad);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const observer = useRef<IntersectionObserver | null>(null);

  const fetchData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setIsLoading(true);
        setCursor(undefined);
      } else {
        setIsLoadingMore(true);
      }
      setError(null);

      try {
        const currentCursor = isRefresh ? undefined : cursor;
        const result = await fetchFn(currentCursor);

        if (isRefresh) {
          setItems(result.items);
        } else {
          setItems((previous) => [...previous, ...result.items]);
        }

        setCursor(result.nextCursor);
        setHasMore(result.hasMore);
      } catch (error_) {
        setError(
          error_ instanceof Error ? error_ : new Error("Failed to fetch"),
        );
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [cursor, fetchFn],
  );

  // Initial load
  useEffect(() => {
    if (initialLoad) {
      void fetchData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = useCallback(() => {
    if (!isLoadingMore && hasMore && !isLoading) {
      void fetchData(false);
    }
  }, [fetchData, hasMore, isLoading, isLoadingMore]);

  const refresh = useCallback(() => {
    void fetchData(true);
  }, [fetchData]);

  // Intersection Observer callback for infinite scroll
  const lastElementRef = useCallback(
    (node: HTMLElement | null) => {
      if (isLoading || isLoadingMore) {
        return;
      }

      if (observer.current) {
        observer.current.disconnect();
      }

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            loadMore();
          }
        },
        { threshold: 0.1, rootMargin: "100px" },
      );

      if (node) {
        observer.current.observe(node);
      }
    },
    [hasMore, isLoading, isLoadingMore, loadMore],
  );

  return {
    items,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMore,
    refresh,
    lastElementRef,
  };
}
