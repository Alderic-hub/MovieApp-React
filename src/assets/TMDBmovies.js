// src/assets/TMDBmovies.js
const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = "7bcea19d4872bfcea9abc21c2f317c2d"

export async function get40TrendingMovies(props) {
  try {
    // Pass api_key directly in the query string for both page 1 and page 2
    const page1Response = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}&language=en-US&page=${props.page}`);

    if (!page1Response.ok ) {
      throw new Error(`TMDB Error: ${page1Response.status}`);
    }

    const page1Data = await page1Response.json();

    // Combine both 20-movie arrays into a single 40-movie array
    console.log('Fetched movies:', page1Data.results);
    return [...page1Data.results];
  } catch (error) {
    console.error('Failed to fetch trending movies:', error);
    return [];
  }
}

export const FILTER_OPTIONS = {
  genre: [
    { label: 'All', value: '' },
    { label: 'Action', value: '28' },
    { label: 'Adventure', value: '12' },
    { label: 'Animation', value: '16' },
    { label: 'Comedy', value: '35' },
    { label: 'Crime', value: '80' },
    { label: 'Documentary', value: '99' },
    { label: 'Drama', value: '18' },
    { label: 'Fantasy', value: '14' },
    { label: 'Horror', value: '27' },
    { label: 'Mystery', value: '9648' },
    { label: 'Romance', value: '10749' },
    { label: 'Sci-Fi', value: '878' },
    { label: 'Thriller', value: '53' },
  ],
  year: [
    { label: 'Any', value: '' },
    { label: '2026', value: '2026' },
    { label: '2025', value: '2025' },
    { label: '2024', value: '2024' },
    { label: '2023', value: '2023' },
    { label: '2022', value: '2022' },
    { label: '2021', value: '2021' },
    { label: '2020', value: '2020' },
    { label: '2010s', value: '2010s' },
    { label: '2000s', value: '2000s' },
  ],
  provider: [
    { label: 'All', value: '' },
    { label: 'Netflix', value: '8' },
    { label: 'Prime Video', value: '9' },
    { label: 'Disney+', value: '337' },
    { label: 'Apple TV+', value: '350' },
    { label: 'Max', value: '1899' },
    { label: 'Hulu', value: '15' },
  ],
  country: [
    { label: 'Any', value: '' },
    { label: 'United States', value: 'US' },
    { label: 'United Kingdom', value: 'GB' },
    { label: 'South Korea', value: 'KR' },
    { label: 'Japan', value: 'JP' },
    { label: 'France', value: 'FR' },
    { label: 'India', value: 'IN' },
    { label: 'Spain', value: 'ES' },
  ],
  sort: [
    { label: 'Popular', value: 'popularity.desc' },
    { label: 'Top Rated', value: 'vote_average.desc' },
    { label: 'Newest', value: 'primary_release_date.desc' },
    { label: 'Oldest', value: 'primary_release_date.asc' },
    { label: 'Most Voted', value: 'vote_count.desc' },
  ],
};

export async function discoverMovies({
  genre = '',
  year = '',
  provider = '',
  country = '',
  sort = 'popularity.desc',
  page = 1,
}) {
  try {
    const params = new URLSearchParams({
      api_key: API_KEY,
      language: 'en-US',
      include_adult: 'false',
      sort_by: sort || 'popularity.desc',
      page: String(page),
    });

    if (genre) params.set('with_genres', genre);

    if (year === '2010s') {
      params.set('primary_release_date.gte', '2010-01-01');
      params.set('primary_release_date.lte', '2019-12-31');
    } else if (year === '2000s') {
      params.set('primary_release_date.gte', '2000-01-01');
      params.set('primary_release_date.lte', '2009-12-31');
    } else if (year) {
      params.set('primary_release_year', year);
    }

    if (provider) {
      params.set('with_watch_providers', provider);
      params.set('watch_region', country || 'US');
    }

    if (country) {
      params.set('with_origin_country', country);
    }

    if (sort === 'vote_average.desc') {
      params.set('vote_count.gte', '250');
    }

    const response = await fetch(`${BASE_URL}/discover/movie?${params}`);

    if (!response.ok) {
      throw new Error(`TMDB Discover Error: ${response.status}`);
    }

    const data = await response.json();
    return {
      results: data.results || [],
      page: data.page || page,
      total_pages: data.total_pages || 1,
    };
  } catch (error) {
    console.error('Failed to discover movies:', error);
    return {
      results: [],
      page,
      total_pages: 0,
    };
  }
}

// Normalize titles before comparing them
function normalizeTitle(title = '') {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}


// Calculate how closely a movie title matches the query
function getTitleScore(movie, query) {
  const search = normalizeTitle(query);
  const title = normalizeTitle(movie.title);
  const original = normalizeTitle(movie.original_title);

  if (title === search) return 1;
  if (original === search) return 0.98;

  if (title.startsWith(search)) return 0.90;
  if (original.startsWith(search)) return 0.86;

  if (title.includes(search)) return 0.78;
  if (original.includes(search)) return 0.72;

  return 0;
}


// Normalize popularity into a score between 0 and 1
function getPopularityScore(popularity = 0) {
  const p = Math.max(0, popularity);
  return p / (p + 100);
}


// Calculate a vote-count-adjusted rating
function getWeightedRating(movie) {
  const R = movie.vote_average || 0;
  const v = movie.vote_count || 0;

  const C = 6.5; // Assumed average rating
  const m = 300; // Vote-count threshold

  return (v / (v + m)) * R +
         (m / (v + m)) * C;
}


// Combine all ranking factors
function getMovieScore(movie, query) {
  const titleScore = getTitleScore(movie, query);

  const popularityScore = getPopularityScore(movie.popularity);

  const ratingScore = getWeightedRating(movie) / 10;

  const voteScore = (movie.vote_count || 0) /
                    ((movie.vote_count || 0) + 500);

  return (
    titleScore * 0.20 +
    popularityScore * 0.60 +
    ratingScore * 0.15 +
    voteScore * 0.05
  );
}


// Rank movies from highest score to lowest
function rankMovies(movies, query) {
  return [...movies].sort(
    (a, b) => getMovieScore(b, query) - getMovieScore(a, query)
  );
}


export async function searchMovies({ query = '', page = 1 }) {
  const trimmedQuery = query.trim();

  if (!trimmedQuery) {
    return {
      results: [],
      page: 1,
      total_pages: 0,
      total_results: 0,
    };
  }

  try {
    const params = new URLSearchParams({
      api_key: API_KEY,
      language: 'en-US',
      query: trimmedQuery,
      page: String(page),
    });

    const response = await fetch(
      `${BASE_URL}/search/movie?${params}`
    );

    if (!response.ok) {
      throw new Error(`TMDB Search Error: ${response.status}`);
    }

    const data = await response.json();

    return {
      ...data,
      results: rankMovies(data.results || [], trimmedQuery),
    };

  } catch (error) {
    console.error('Failed to search movies:', error);

    return {
      results: [],
      page,
      total_pages: 0,
      total_results: 0,
    };
  }
}

export async function getMovieDetails(movieId) {
  try {
    const response = await fetch(
      `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=en-US&append_to_response=credits,videos,images,release_dates&include_image_language=en,null`
    );

    if (!response.ok) {
      throw new Error(`TMDB Details Error: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch movie details:', error);
    return null;
  }
}

export async function getFavoriteMovies(props) {
  try {
    const request = props.favorite.map((id) =>
      fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`)
    );
    const responses = await Promise.all(request);
    const movies = await Promise.all(responses.map((r) => r.json()));
    console.log('Fetched favorite movies:', movies);
    return movies;
  } catch (error) {

    console.error('Failed to fetch favorite movies:', error);
    return [];
  }
}
