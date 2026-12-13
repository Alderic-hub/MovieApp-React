import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MovieDetails from './components/MovieDetails';
import Home from './pages/Home';
import MediaPage from './pages/MediaPage';
import Search from './pages/Search';
import ProviderPage from './pages/ProviderPage';
import Favorites from './pages/Favorites';
import NotFound from './pages/NotFound';
import useFavorites from './hooks/useFavorites';
import { DEFAULT_FILTERS, FILTER_OPTIONS, hasActiveFilters } from './constants/filters';
import { setPageTint } from './utils/color';
import './App.css';

export default function App() {
  const favorites = useFavorites();
  const { pathname } = useLocation();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  function handleFilterChange(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
  }

  // Home, Movies and Shows tabs start fresh
  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  // The page tint only exists where a hero is on screen: Home, and Movies /
  // Shows while no filter is active. Everywhere else it fades back to the
  // default background. (The Hero sets the colour itself.)
  const hasHero =
    pathname === '/' ||
    ((pathname === '/movies' || pathname === '/shows') && !hasActiveFilters(filters));
  useEffect(() => {
    if (!hasHero) setPageTint(null);
  }, [hasHero]);

  return (
    <div className="App">
      <div className="page-bg" aria-hidden="true" />
      <Navbar
        onResetFilters={handleResetFilters}
        favoriteCount={favorites.ids.length}
        filters={filters}
        onFilterChange={handleFilterChange}
        filterOptions={FILTER_OPTIONS}
      />
      <main className="MainBody">
        <Routes>
          <Route path="/" element={<Home favorites={favorites} />} />
          <Route
            path="/movies"
            element={
              <MediaPage key="movie" type="movie" favorites={favorites} filters={filters} />
            }
          />
          <Route
            path="/shows"
            element={
              <MediaPage key="tv" type="tv" favorites={favorites} filters={filters} />
            }
          />
          <Route path="/search" element={<Search />} />
          <Route path="/provider/:id" element={<ProviderPage />} />
          <Route path="/favorites" element={<Favorites ids={favorites.ids} />} />
          <Route
            path="/movie/:id"
            element={
              <MovieDetails
                type="movie"
                favoriteIds={favorites.ids}
                onToggle={favorites.toggle}
              />
            }
          />
          <Route
            path="/tv/:id"
            element={
              <MovieDetails
                type="tv"
                favoriteIds={favorites.ids}
                onToggle={favorites.toggle}
              />
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
