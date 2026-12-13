import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MovieRow from '../components/MovieRow';
import { getFavoriteItems } from '../services/tmdb';
import { favKey } from '../utils/media';

export default function Favorites({ ids }) {
  const [loaded, setLoaded] = useState({ key: null, movies: [], error: null });
  const key = ids.join(',');

  useEffect(() => {
    if (ids.length === 0) return;
    let ignore = false;

    getFavoriteItems(ids)
      .then((movies) => {
        if (!ignore) setLoaded({ key, movies, error: null });
      })
      .catch(() => {
        if (!ignore) {
          setLoaded({ key, movies: [], error: 'Could not load your list.' });
        }
      });

    return () => {
      ignore = true;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = loaded.key === key;
  const byKey = new Map(
    loaded.movies.map((item) => [favKey(item.media_type, item.id), item])
  );
  // Most recently added first
  const movies = [...ids]
    .reverse()
    .map((key) => byKey.get(key))
    .filter(Boolean);

  if (ids.length === 0) {
    return (
      <section className="Movie-row_and_heading">
        <h2 className="heading">My List</h2>
        <div className="row-status">
          <p>Your list is empty. Open a movie or show and tap the heart to save it.</p>
          <Link to="/" className="row-link">
            Browse movies and shows
          </Link>
        </div>
      </section>
    );
  }

  return (
    <MovieRow
      movies={movies}
      heading="My List"
      loading={!ready}
      error={ready ? loaded.error : null}
      emptyMessage="Those titles couldn't be loaded right now."
    />
  );
}
