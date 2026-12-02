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

export async function searchMovies(props) {
  try {
    const response = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(props.query)}&page=${props.page}`
    );

    if (!response.ok) {
      throw new Error(`TMDB Error: ${response.status}`);
    }

    const data = await response.json();

    return data.results;

  } catch (error) {
    console.error('Failed to search movies:', error);
    return [];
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
