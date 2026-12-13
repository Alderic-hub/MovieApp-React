import { useEffect, useRef, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import MovieRow from '../components/MovieRow';
import InfiniteScroll from '../components/InfiniteScroll';
import usePagedFeed from '../hooks/usePagedFeed';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { searchAll } from '../services/tmdb';
import '../css/Pages.css';

// A search box and a prompt. Results appear underneath once you type.
export default function Search() {
  const inputRef = useRef(null);
  const [text, setText] = useState('');
  const query = useDebouncedValue(text.trim(), 400);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const feed = usePagedFeed((page) => searchAll({ query, page }), query, Boolean(query));

  function handleSubmit(e) {
    e.preventDefault();
    inputRef.current?.blur();
  }

  return (
    <div className={`search-page ${query ? 'has-query' : ''}`}>
      <div className="search-hero">
        <form className="search-box" role="search" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            placeholder="Search"
            aria-label="Search movies and shows"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" className="search-submit" aria-label="Search">
            <SearchIcon size={20} strokeWidth={2.3} />
          </button>
        </form>

        {!text.trim() && (
          <p className="search-prompt">Search for a movie or show to get started.</p>
        )}
      </div>

      {query && (
        <>
          <MovieRow
            movies={feed.items}
            heading={`Results for “${query}”`}
            loading={feed.loading}
            error={feed.error}
            emptyMessage={`No results for “${query}”.`}
            onRetry={feed.retry}
          />
          <InfiniteScroll
            onReach={feed.loadMore}
            hasMore={feed.hasMore}
            loading={feed.loading}
            itemCount={feed.items.length}
          />
        </>
      )}
    </div>
  );
}
