import { useCallback, useEffect, useRef, useState } from 'react';

const EMPTY = { items: [], page: 0, totalPages: 0, loading: false, error: null };
const LOADING = { ...EMPTY, loading: true };

function dedupe(movies) {
  const seen = new Set();
  return movies.filter((movie) => {
    if (seen.has(movie.id)) return false;
    seen.add(movie.id);
    return true;
  });
}

/**
 * A paginated list. Page 1 loads whenever `key` changes (and `enabled` is
 * true); loadMore() fetches the next page. `fetchPage(page)` must resolve to
 * { results, page, total_pages }.
 *
 * Stale responses are ignored, and loadMore can't run twice at once.
 */
export default function usePagedFeed(fetchPage, key, enabled = true) {
  const [state, setState] = useState({ ...EMPTY, forKey: null });
  const requestId = useRef(0);
  const busy = useRef(false);
  const latest = useRef({ fetchPage, key, state });

  useEffect(() => {
    latest.current = { fetchPage, key, state };
  });

  const run = useCallback(async (page, replace, forKey) => {
    const id = replace ? ++requestId.current : requestId.current;
    busy.current = true;

    try {
      const data = await latest.current.fetchPage(page);
      if (id !== requestId.current) return;
      setState((prev) => ({
        forKey,
        items: dedupe(replace ? data.results : [...prev.items, ...data.results]),
        page: data.page || page,
        totalPages: data.total_pages || 0,
        loading: false,
        error: null,
      }));
    } catch (error) {
      if (id !== requestId.current) return;
      console.error(error);
      setState((prev) => ({
        ...(prev.forKey === forKey ? prev : { ...EMPTY, forKey }),
        loading: false,
        error: 'Something went wrong while loading movies.',
      }));
    } finally {
      if (id === requestId.current) busy.current = false;
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      // Cancel anything in flight; the hook reports an empty list meanwhile.
      requestId.current += 1;
      busy.current = false;
      return;
    }
    run(1, true, key);
  }, [key, enabled, run]);

  const loadMore = useCallback(() => {
    const { key: forKey, state: current } = latest.current;
    if (busy.current || current.forKey !== forKey) return;
    if (current.error || current.page === 0 || current.page >= current.totalPages) {
      return;
    }
    setState((prev) => ({ ...prev, loading: true }));
    run(current.page + 1, false, forKey);
  }, [run]);

  const retry = useCallback(() => {
    const { key: forKey, state: current } = latest.current;
    if (busy.current) return;
    const firstPage = current.forKey !== forKey || current.page === 0;
    setState((prev) => ({
      ...(prev.forKey === forKey ? prev : { ...EMPTY, forKey }),
      loading: true,
      error: null,
    }));
    run(firstPage ? 1 : current.page + 1, firstPage, forKey);
  }, [run]);

  let view = state;
  if (!enabled) view = EMPTY;
  else if (state.forKey !== key) view = LOADING;

  return {
    items: view.items,
    loading: view.loading,
    error: view.error,
    hasMore: view.page > 0 && view.page < view.totalPages,
    loadMore,
    retry,
  };
}
