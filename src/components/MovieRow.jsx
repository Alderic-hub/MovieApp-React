import Card from './Card';
import { getDate, getTitle, getType } from '../utils/media';
import '../css/MovieRow.css';

const SKELETON_COUNT = 12;

export default function MovieRow({
  movies,
  type = 'movie',
  heading,
  loading = false,
  error = null,
  emptyMessage = 'Nothing here yet.',
  onRetry,
}) {
  const showSkeletons = loading && movies.length === 0;
  const showEmpty = !loading && !error && movies.length === 0;

  return (
    <section className="Movie-row_and_heading">
      <h2 className="heading">{heading}</h2>

      <div className="movie-row">
        {movies.map((movie) => (
          <Card
            key={`${getType(movie, type)}-${movie.id}`}
            id={movie.id}
            type={getType(movie, type)}
            title={getTitle(movie)}
            rating={movie.vote_average}
            releaseDate={getDate(movie)}
            posterPath={movie.poster_path}
          />
        ))}

        {showSkeletons &&
          Array.from({ length: SKELETON_COUNT }, (_, i) => (
            <div key={i} className="card card-skeleton" aria-hidden="true" />
          ))}
      </div>

      {showEmpty && <p className="row-status">{emptyMessage}</p>}

      {error && (
        <div className="row-status row-error" role="alert">
          <p>{error}</p>
          {onRetry && (
            <button type="button" onClick={onRetry}>
              Try again
            </button>
          )}
        </div>
      )}
    </section>
  );
}
