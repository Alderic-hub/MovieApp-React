// Re-ranks TMDB search results so exact and close title matches come first,
// with popularity and rating as tie-breakers.

function normalizeTitle(title = '') {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTitleScore(movie, query) {
  const search = normalizeTitle(query);
  const title = normalizeTitle(movie.title || movie.name);
  const original = normalizeTitle(movie.original_title || movie.original_name);

  if (title === search) return 1;
  if (original === search) return 0.98;
  if (title.startsWith(search)) return 0.9;
  if (original.startsWith(search)) return 0.86;
  if (title.includes(search)) return 0.78;
  if (original.includes(search)) return 0.72;
  return 0;
}

function getPopularityScore(popularity = 0) {
  const p = Math.max(0, popularity);
  return p / (p + 100);
}

// Vote-count-adjusted rating (a movie with 3 votes can't beat one with 30,000)
function getWeightedRating(movie) {
  const R = movie.vote_average || 0;
  const v = movie.vote_count || 0;
  const C = 6.5;
  const m = 300;
  return (v / (v + m)) * R + (m / (v + m)) * C;
}

function getMovieScore(movie, query) {
  const votes = movie.vote_count || 0;
  return (
    getTitleScore(movie, query) * 0.55 +
    getPopularityScore(movie.popularity) * 0.25 +
    (getWeightedRating(movie) / 10) * 0.12 +
    (votes / (votes + 500)) * 0.08
  );
}

export function rankMovies(movies, query) {
  return [...movies].sort(
    (a, b) => getMovieScore(b, query) - getMovieScore(a, query)
  );
}
