import { useState, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import MovieRow from './components/MovieRow';
import Searchbar from './components/Searchbar';
import MovieDetails from './components/MovieDetails';
import { favorite_movies } from './assets/favoriteMovies';
import { Route, Routes } from 'react-router-dom';
import {
  get40TrendingMovies,
  searchMovies,
  discoverMovies,
  getFavoriteMovies,
  FILTER_OPTIONS,
} from './assets/TMDBmovies';
import './app.css';

const DEFAULT_FILTERS = {
  genre: '',
  year: '',
  provider: '',
  country: '',
  sort: 'popularity.desc',
};

export default function App() {
  const searchRef = useRef(null);
  const [favortieMovies, setFavoriteMovies] = useState([]);
  const [searchpage, setSearchpage] = useState(1);
  const [currentSearch, setCurrentSearch] = useState('');
  const [searchMode, setSearchMode] = useState(false);
  const [search_movies, setSearch_movies] = useState([]);
  const [searchTotalpages, setSearchTotalpages] = useState(0);
  const [isSearchloading, setIsSearchLoading] = useState(false);
  const searchRequestId = useRef(0);

  // Filter state
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [filterPage, setFilterPage] = useState(1);
  const [filterTotalPages, setFilterTotalPages] = useState(0);
  const [isFilterLoading, setIsFilterLoading] = useState(false);

  const isFilterMode =
    !searchMode &&
    (filters.genre !== '' ||
      filters.year !== '' ||
      filters.provider !== '' ||
      filters.country !== '' ||
      filters.sort !== 'popularity.desc');

  const [movies, setMovies] = useState(() => {
    const saved = sessionStorage.getItem('movies');
    return saved ? JSON.parse(saved) : [];
  });

  const [page, setPage] = useState(() => {
    const saved = sessionStorage.getItem('movies');
    const parsed = saved ? JSON.parse(saved) : [];
    return parsed.length > 0 ? Math.ceil(parsed.length / 20) + 1 : 1;
  });

  const [favorite, setFavorite] = useState(() => {
    const saved = sessionStorage.getItem('favorite_movies');
    return saved ? JSON.parse(saved) : favorite_movies;
  });

  useEffect(() => {
    if (movies.length > 0) return;

    let ignore = false;

    const first_movie_load = async () => {
      const new_movies = await get40TrendingMovies({ page: 1 });
      if (ignore) return;

      setSearchMode(false);
      if (new_movies && new_movies.length > 0) {
        setMovies(new_movies);
        setPage(2);
      }
    };

    first_movie_load();

    return () => {
      ignore = true;
    };
  }, []);

  // Fetch filtered movies whenever any filter option changes
  useEffect(() => {
    const hasActiveFilters =
      filters.genre !== '' ||
      filters.year !== '' ||
      filters.provider !== '' ||
      filters.country !== '' ||
      filters.sort !== 'popularity.desc';

    if (!hasActiveFilters) {
      setFilteredMovies([]);
      setFilterPage(1);
      setFilterTotalPages(0);
      return;
    }

    let ignore = false;
    setIsFilterLoading(true);

    async function runDiscover() {
      const data = await discoverMovies({ ...filters, page: 1 });
      if (ignore) return;

      setFilteredMovies(data.results);
      setFilterPage(2);
      setFilterTotalPages(data.total_pages);
      setIsFilterLoading(false);
    }

    runDiscover();

    return () => {
      ignore = true;
    };
  }, [filters]);

  useEffect(() => {
    let ignore = false;

    const fetchFavoriteMovies = async () => {
      if (favorite.length === 0) {
        setFavoriteMovies([]);
        return;
      }

      const new_favorite_movies = await getFavoriteMovies({
        favorite: favorite,
      });

      if (!ignore) {
        setFavoriteMovies(new_favorite_movies);
      }
    };

    fetchFavoriteMovies();

    return () => {
      ignore = true;
    };
  }, [favorite]);

  useEffect(() => {
    sessionStorage.setItem('movies', JSON.stringify(movies));
  }, [movies]);

  useEffect(() => {
    sessionStorage.setItem('favorite_movies', JSON.stringify(favorite));
  }, [favorite]);

  function toggleFavorite(movieId) {
    setFavorite((prevfavorite) => {
      const exists = prevfavorite.includes(movieId);
      if (exists) {
        return prevfavorite.filter((id) => id !== movieId);
      }
      return [...prevfavorite, movieId];
    });
  }

  function handleFilterChange(name, value) {
    setSearchMode(false);
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function searchclick() {
    const query = searchRef.current?.value.trim();

    if (!query || isSearchloading) return;

    const requestId = ++searchRequestId.current;

    setIsSearchLoading(true);
    setSearch_movies([]);
    setSearchpage(2);
    setCurrentSearch(query);
    setSearchMode(true);

    try {
      const data = await searchMovies({ query, page: 1 });

      if (requestId !== searchRequestId.current) return;

      setSearch_movies(data.results);
      setSearchTotalpages(data.total_pages);
    } finally {
      if (requestId === searchRequestId.current) {
        setIsSearchLoading(false);
      }
    }
  }

  const Load_more = async () => {
    if (searchMode) {
      if (isSearchloading || searchpage > searchTotalpages) return;

      setIsSearchLoading(true);

      try {
        const data = await searchMovies({
          query: currentSearch,
          page: searchpage,
        });

        setSearch_movies((prev) => {
          const existingIds = new Set(prev.map((movie) => movie.id));

          return [
            ...prev,
            ...data.results.filter((movie) => !existingIds.has(movie.id)),
          ];
        });

        if (data.results.length > 0) {
          setSearchpage((prev) => prev + 1);
        }
      } finally {
        setIsSearchLoading(false);
      }
    } else if (isFilterMode) {
      if (isFilterLoading || filterPage > filterTotalPages) return;

      setIsFilterLoading(true);

      try {
        const data = await discoverMovies({
          ...filters,
          page: filterPage,
        });

        setFilteredMovies((prev) => {
          const existingIds = new Set(prev.map((m) => m.id));
          return [
            ...prev,
            ...data.results.filter((m) => !existingIds.has(m.id)),
          ];
        });

        if (data.results.length > 0) {
          setFilterPage((prev) => prev + 1);
        }
      } finally {
        setIsFilterLoading(false);
      }
    } else {
      const new_movies = await get40TrendingMovies({ page: page });
      if (new_movies) {
        setMovies((prevMovies) => [
          ...prevMovies,
          ...new_movies.filter(
            (newMovie) =>
              !prevMovies.some(
                (existingMovie) => existingMovie.id === newMovie.id
              )
          ),
        ]);
      }
      setPage((prevPage) => prevPage + 1);
    }
  };

  const handleKeydown = (e) => {
    if (e.key === 'Enter') {
      searchclick();
    }
  };

  const on_home_click = () => {
    setSearchMode(false);
    setCurrentSearch('');
    setSearch_movies([]);
    setSearchTotalpages(0);
    setFilters(DEFAULT_FILTERS);
    if (searchRef.current) {
      searchRef.current.value = '';
    }
  };

  const activeMovies = searchMode
    ? search_movies
    : isFilterMode
    ? filteredMovies
    : movies;

  const activeHeading = searchMode
    ? 'Search results'
    : isFilterMode
    ? 'Filtered Movies'
    : 'Trending';

  const isLoadMoreDisabled =
    (searchMode && (isSearchloading || searchpage > searchTotalpages)) ||
    (isFilterMode && (isFilterLoading || filterPage > filterTotalPages));

  return (
    <>
      <Navbar
        on_home_click={on_home_click}
        favoriteCount={favorite.length}
        onSearchFocus={() => searchRef.current?.focus()}
        filters={filters}
        onFilterChange={handleFilterChange}
        filterOptions={FILTER_OPTIONS}
      />
      <div className="MainBody">
        <Routes>
          {/* Home Page */}
          <Route
            path="/"
            element={
              <>
                <Searchbar
                  searchRef={searchRef}
                  searchclick={searchclick}
                  handleKeydown={handleKeydown}
                />
                <MovieRow movies={activeMovies} heading={activeHeading} />
                <button
                  onClick={() => {
                    Load_more();
                  }}
                  disabled={isLoadMoreDisabled}
                >
                  Load More
                </button>
              </>
            }
          />

          {/* Favorites Page */}
          <Route
            path="/favorites"
            element={
              <MovieRow movies={favortieMovies} heading="My Favorites" />
            }
          />

          {/* Movie Details Page */}
          <Route
            path="/movie/:id"
            element={
              <MovieDetails isFavorite={favorite} onToggle={toggleFavorite} />
            }
          />
        </Routes>
      </div>
    </>
  );
}