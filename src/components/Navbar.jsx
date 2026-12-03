import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Film, Heart, Search, ChevronDown, X } from 'lucide-react';
import { FILTER_OPTIONS } from '../assets/TMDBmovies';
import '../css/Navbar.css';

const FILTER_CONFIG = [
  { key: 'genre', defaultLabel: 'Genre' },
  { key: 'year', defaultLabel: 'Year' },
  { key: 'provider', defaultLabel: 'Provider' },
  { key: 'country', defaultLabel: 'Country' },
  { key: 'sort', defaultLabel: 'Sort by' },
];

export default function Navbar({
  on_home_click,
  favoriteCount = 0,
  onSearchFocus,
  filters = {
    genre: '',
    year: '',
    provider: '',
    country: '',
    sort: 'popularity.desc',
  },
  onFilterChange,
  filterOptions = FILTER_OPTIONS,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const filterBarRef = useRef(null);

  const [scrolled, setScrolled] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  // Scroll listener. Uses a capture listener on the document so it also works
  // when .MainBody mounts after the navbar, and re-checks on every route change.
  useEffect(() => {
    const getScrollTop = () => {
      const mainBody = document.querySelector('.MainBody');
      return Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        mainBody ? mainBody.scrollTop : 0
      );
    };

    const handleScroll = (e) => {
      // Ignore scrolling inside the navbar itself (e.g. a long dropdown menu)
      if (e && e.target instanceof Element && e.target.closest('.Navbar')) return;
      setScrolled(getScrollTop() > 40);
    };

    handleScroll();
    document.addEventListener('scroll', handleScroll, {
      passive: true,
      capture: true,
    });
    return () => document.removeEventListener('scroll', handleScroll, true);
  }, [location.pathname]);

  // Close open dropdown menu on outside click
  useEffect(() => {
    if (!openDropdown) return;

    const handleDocumentClick = (e) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, [openDropdown]);

  const handleQuickSearch = () => {
    setOpenDropdown(null);
    navigate('/');
    if (onSearchFocus) {
      setTimeout(() => onSearchFocus(), 60);
    }
  };

  const handleOpenFilters = () => {
    setFiltersOpen(true);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleCancelFilters = () => {
    setOpenDropdown(null);
    setFiltersOpen(false);
  };

  const handleSelectOption = (key, optionValue) => {
    setOpenDropdown(null);
    if (location.pathname !== '/') {
      navigate('/');
    }
    if (onFilterChange) {
      onFilterChange(key, optionValue);
    }
  };

  const getButtonDisplay = (key, defaultLabel) => {
    const options = filterOptions[key] || [];
    const currentValue = filters[key] ?? '';
    const firstOption = options[0];

    if (!firstOption || currentValue === firstOption.value || currentValue === '') {
      return { text: defaultLabel, isChosen: false };
    }

    const matched = options.find((opt) => opt.value === currentValue);
    return {
      text: matched ? matched.label : defaultLabel,
      isChosen: Boolean(matched),
    };
  };

  return (
    <header
      className={`Navbar ${scrolled ? 'scrolled' : ''} ${
        filtersOpen ? 'filters-open' : ''
      }`}
    >
      {/* Left Brand Cluster */}
      <Link
        to="/"
        className="Navbar_brand"
        onClick={() => {
          setOpenDropdown(null);
          if (on_home_click) on_home_click();
        }}
      >
        <svg
          className="PopcornIcon"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 9a2.5 2.5 0 0 1 1.2-4.6 3 3 0 0 1 5.6 0A2.5 2.5 0 0 1 17 9" />
          <path d="M9.5 8.5a2 2 0 0 1 5 0" />
          <path d="M5 9h14l-1.8 11.5a1 1 0 0 1-1 .5H7.8a1 1 0 0 1-1-.5L5 9z" />
          <line x1="9.5" y1="9" x2="10.2" y2="21" />
          <line x1="14.5" y1="9" x2="13.8" y2="21" />
        </svg>
        <h2>Watchlist</h2>
      </Link>

      {/* Pill + Secondary Filter Bar (right-aligned on load, centred after scroll) */}
      <div className="Navbar_center">
        <nav className="Navbar_pill" aria-label="Primary Navigation">
          <NavLink
            to="/"
            end
            onClick={() => {
              setOpenDropdown(null);
              if (on_home_click) on_home_click();
            }}
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <Film size={16} strokeWidth={2.2} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/favorites"
            onClick={() => setOpenDropdown(null)}
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <Heart size={16} strokeWidth={2.2} />
            <span>My List</span>
            {favoriteCount > 0 && (
              <span className="nav-fav-count">{favoriteCount}</span>
            )}
          </NavLink>

          <span className="nav-pill-divider" aria-hidden="true" />

          <button
            type="button"
            className="nav-pill-icon-btn nav-pill-search"
            onClick={handleQuickSearch}
            aria-label="Search movies"
            title="Search movies"
          >
            <Search size={17} strokeWidth={2.2} />
          </button>

          <div className="nav-genre-wrap">
            <button
              type="button"
              className="nav-pill-icon-btn nav-pill-genre"
              onClick={handleOpenFilters}
              aria-label="Genre"
              aria-expanded={filtersOpen}
            >
              <svg
                className="nav-genre-icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 0h6v6h-6v-6z" />
              </svg>
              <span>Genre</span>
            </button>
          </div>
        </nav>

        {/* Secondary Filter Bar (always mounted so closing transition plays) */}
        <div
          ref={filterBarRef}
          className="Navbar_filters"
          aria-hidden={!filtersOpen}
        >
          {FILTER_CONFIG.map(({ key, defaultLabel }) => {
            const { text, isChosen } = getButtonDisplay(key, defaultLabel);
            const isOpen = openDropdown === key;
            const options = filterOptions[key] || [];
            const currentValue = filters[key] ?? '';

            return (
              <div key={key} className="filter-dropdown">
                <button
                  type="button"
                  className={`filter-pill-btn ${isChosen ? 'chosen' : ''} ${
                    isOpen ? 'open' : ''
                  }`}
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === key ? null : key))
                  }
                  aria-expanded={isOpen}
                >
                  <span>{text}</span>
                  <ChevronDown size={15} className="filter-chevron" />
                </button>

                {isOpen && (
                  <div className="filter-menu" role="menu">
                    {options.map((opt, idx) => {
                      const isSelected =
                        idx === 0
                          ? currentValue === '' || currentValue === opt.value
                          : currentValue === opt.value;

                      return (
                        <button
                          key={`${key}-${opt.label}`}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          className={`filter-menu-item ${
                            isSelected ? 'selected' : ''
                          }`}
                          onClick={() => handleSelectOption(key, opt.value)}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            className="filter-pill-btn"
            onClick={handleCancelFilters}
          >
            <X size={15} />
            <span>Cancel</span>
          </button>
        </div>
      </div>
    </header>
  );
}
