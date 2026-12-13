import { useEffect, useRef } from 'react';

// Invisible marker below a list. When it comes within ~600px of the viewport,
// onReach() is called. The observer is recreated after every load, so if the
// marker is still visible (short pages, tall screens) the next page loads too.
export default function InfiniteScroll({ onReach, hasMore, loading, itemCount }) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) onReach();
      },
      { rootMargin: '0px 0px 600px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [onReach, hasMore, loading, itemCount]);

  return (
    <div ref={sentinelRef} className="infinite-sentinel" aria-hidden="true">
      {loading && itemCount > 0 && <span className="infinite-spinner" />}
    </div>
  );
}
