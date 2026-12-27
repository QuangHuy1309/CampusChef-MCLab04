import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError, toMessage } from "@/lib/errors";
import type { RecipeQuery, RecipeSummary } from "@/types/recipe";
import { recipeService } from "../services/recipeService";

export type LoadStatus = "loading" | "success" | "error";

export function useRecipes(query: RecipeQuery) {
  const [items, setItems] = useState<RecipeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const loadingMoreRef = useRef(false);
  const moreControllerRef = useRef<AbortController | null>(null);

  // Reset synchronously when query changes so stale results never flash
  const [prevQuery, setPrevQuery] = useState(query);
  if (query !== prevQuery) {
    setPrevQuery(query);
    setItems([]);
    setTotal(0);
    setStatus("loading");
    setError(null);
    setLoadMoreError(null);
  }

  useEffect(() => {
    const controller = new AbortController();
    moreControllerRef.current?.abort();
    loadingMoreRef.current = false;
    setIsLoadingMore(false);

    async function loadFirstPage() {
      try {
        const page = await recipeService.list(query, 0, controller.signal);
        setItems(page.items);
        setTotal(page.total);
        setLoadMoreError(null);
        setStatus("success");
      } catch (e: unknown) {
        if (isAbortError(e)) return;
        setError(toMessage(e));
        setStatus("error");
      } finally {
        if (!controller.signal.aborted) {
          setIsRefreshing(false);
        }
      }
    }

    loadFirstPage();
    return () => controller.abort();
  }, [query, reloadKey]);

  const hasMore = items.length < total;

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore || status !== "success") return;
    loadingMoreRef.current = true;
    const controller = new AbortController();
    moreControllerRef.current = controller;
    setIsLoadingMore(true);
    setLoadMoreError(null);

    try {
      const page = await recipeService.list(query, items.length, controller.signal);
      if (controller.signal.aborted) return;
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const next = page.items.filter((item) => !seen.has(item.id));
        return [...prev, ...next];
      });
      setTotal(page.total);
    } catch (e: unknown) {
      if (!isAbortError(e)) {
        setLoadMoreError(toMessage(e));
      }
    } finally {
      if (!controller.signal.aborted) {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      }
    }
  }, [hasMore, status, query, items.length]);

  const retry = useCallback(() => {
    setError(null);
    setStatus("loading");
    setReloadKey((current) => current + 1);
  }, []);

  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setLoadMoreError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return {
    items,
    total,
    status,
    error,
    isRefreshing,
    isLoadingMore,
    loadMoreError,
    hasMore,
    retry,
    refresh,
    loadMore,
  };
}
