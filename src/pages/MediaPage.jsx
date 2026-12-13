import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import InfiniteScroll from '../components/InfiniteScroll';
import useHeroSlides from '../hooks/useHeroSlides';
import usePagedFeed from '../hooks/usePagedFeed';
import { discover, getList } from '../services/tmdb';
import { hasActiveFilters } from '../constants/filters';

// The Movies and Shows pages. Without filters: a rotating hero of the top 6
// titles, then a poster grid of popular titles. With a filter active the hero
// (and the page tint) goes away and the filtered grid takes the top of the
// page. Both grids keep loading as you scroll.
export default function MediaPage({ type, favorites, filters }) {
  const hero = useHeroSlides(type);
  const noun = type === 'tv' ? 'Shows' : 'Movies';
  const filtered = hasActiveFilters(filters);

  // The key includes the type and filters, so changing a filter starts again
  // from page 1 and stale results are never shown.
  const feed = usePagedFeed(
    (page) =>
      filtered ? discover(type, { ...filters, page }) : getList(type, 'popular', page),
    filtered ? `filtered:${type}:${JSON.stringify(filters)}` : `popular:${type}`
  );

  return (
    <>
      {!filtered && (
        <Hero
          {...hero}
          favoriteIds={favorites.ids}
          onToggle={favorites.toggle}
        />
      )}
      <MovieRow
        type={type}
        movies={feed.items}
        heading={`${filtered ? 'Filtered' : 'Popular'} ${noun}`}
        loading={feed.loading}
        error={feed.error}
        emptyMessage={
          filtered
            ? `No ${noun.toLowerCase()} match these filters. Try changing or clearing one.`
            : `No ${noun.toLowerCase()} to show right now.`
        }
        onRetry={feed.retry}
      />
      <InfiniteScroll
        onReach={feed.loadMore}
        hasMore={feed.hasMore}
        loading={feed.loading}
        itemCount={feed.items.length}
      />
    </>
  );
}
