import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Film,
  Heart,
  Clapperboard,
  Tv,
  Search,
  ChevronDown,
  X,
} from 'lucide-react';
import { DEFAULT_FILTERS, FILTER_OPTIONS, hasActiveFilters } from '../constants/filters';
import '../css/Navbar.css';

const FILTER_CONFIG = [
  { key: 'genre', defaultLabel: 'Genre' },
  { key: 'year', defaultLabel: 'Year' },
  { key: 'provider', defaultLabel: 'Provider' },
  { key: 'country', defaultLabel: 'Country' },
  { key: 'sort', defaultLabel: 'Sort by' },
];

export default function Navbar({
  onResetFilters,
  favoriteCount = 0,
  filters = DEFAULT_FILTERS,
  onFilterChange,
  filterOptions = FILTER_OPTIONS,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const filterBarRef = useRef(null);
  const genreBtnRef = useRef(null);
  const focusMenuOnOpen = useRef(false);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  // Filters live on the Movies and Shows pages, so the bar only exists there.
  const onMediaPage = location.pathname === '/movies' || location.pathname === '/shows';
  const currentType = location.pathname === '/shows' ? 'tv' : 'movie';
  const barOpen = filtersOpen && onMediaPage;
  const filtersActive = hasActiveFilters(filters);

  // Leaving Movies/Shows by any route (link, keyboard, back button) closes
  // the bar, so it can't reappear open later.
  const [seenPath, setSeenPath] = useState(location.pathname);
  if (seenPath !== location.pathname) {
    setSeenPath(location.pathname);
    if (!onMediaPage) {
      setFiltersOpen(false);
      setOpenDropdown(null);
    }
  }

  // Close the whole filter bar (and any open dropdown) when clicking outside
  // it, or on Escape. Chosen filters stay applied, same as the Cancel button.
  useEffect(() => {
    if (!barOpen) return;

    const handlePointerDown = (e) => {
      if (filterBarRef.current && !filterBarRef.current.contains(e.target)) {
        setOpenDropdown(null);
        setFiltersOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      setOpenDropdown(null);
      setFiltersOpen(false);
      // The Genre button reappears; hand keyboard focus back to it.
      requestAnimationFrame(() => genreBtnRef.current?.focus());
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [barOpen]);

  // Move focus into a menu opened with the keyboard
  useEffect(() => {
    if (!openDropdown || !focusMenuOnOpen.current) return;
    focusMenuOnOpen.current = false;
    const menu = filterBarRef.current?.querySelector('.filter-menu');
    (menu?.querySelector('.selected') || menu?.querySelector('button'))?.focus();
  }, [openDropdown]);

  const handleFilterBarKeyDown = (e) => {
    if (!openDropdown) return;
    const menu = filterBarRef.current?.querySelector('.filter-menu');
    const items = menu ? Array.from(menu.querySelectorAll('button')) : [];
    const index = items.indexOf(document.activeElement);

    if (index !== -1 && e.key === 'ArrowDown') {
      e.preventDefault();
      items[(index + 1) % items.length].focus();
    } else if (index !== -1 && e.key === 'ArrowUp') {
      e.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    } else if (index !== -1 && e.key === 'Home') {
      e.preventDefault();
      items[0].focus();
    } else if (index !== -1 && e.key === 'End') {
      e.preventDefault();
      items[items.length - 1].focus();
    }
  };

  const handleTriggerKeyDown = (e, key) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      focusMenuOnOpen.current = true;
      setOpenDropdown(key);
    }
  };

  // Opening Genre anywhere but Movies / Shows takes you to Movies first;
  // on Shows it stays on Shows.
  const handleOpenFilters = () => {
    setFiltersOpen(true);
    if (!onMediaPage) navigate('/movies');
  };

  // Movies | Shows switch inside the bar. Filters are kept.
  const handleSwitchType = (type) => {
    setOpenDropdown(null);
    if (type === currentType) return;
    navigate(type === 'tv' ? '/shows' : '/movies');
    window.scrollTo({ top: 0 });
  };

  // Home / Movies / Shows tabs start fresh, even when already on that page.
  const handleTabClick = () => {
    setOpenDropdown(null);
    if (onResetFilters) onResetFilters();
  };

  const handleCancelFilters = () => {
    setOpenDropdown(null);
    setFiltersOpen(false);
  };

  const handleSelectOption = (key, optionValue) => {
    setOpenDropdown(null);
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
      className={`Navbar ${barOpen ? 'filters-open' : ''}`}
    >
      {/* Left Brand Cluster */}
      <Link
        to="/"
        className="Navbar_brand"
        onClick={handleTabClick}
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
            onClick={handleTabClick}
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <Film size={16} strokeWidth={2.2} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/movies"
            onClick={handleTabClick}
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <Clapperboard size={16} strokeWidth={2.2} />
            <span>Movies</span>
          </NavLink>

          <NavLink
            to="/shows"
            onClick={handleTabClick}
            className={({ isActive }) =>
              `nav-pill-link ${isActive ? 'active' : ''}`
            }
          >
            <Tv size={16} strokeWidth={2.2} />
            <span>Shows</span>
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

          <NavLink
            to="/search"
            onClick={() => setOpenDropdown(null)}
            className={({ isActive }) =>
              `nav-pill-icon-btn nav-pill-search ${isActive ? 'active' : ''}`
            }
            aria-label="Search"
            title="Search"
          >
            <Search size={17} strokeWidth={2.2} />
          </NavLink>

          <div className="nav-genre-wrap">
            <button
              type="button"
              ref={genreBtnRef}
              className={`nav-pill-icon-btn nav-pill-genre ${
                filtersActive && onMediaPage ? 'has-filters' : ''
              }`}
              onClick={handleOpenFilters}
              aria-label={filtersActive && onMediaPage ? 'Genre (filters active)' : 'Genre'}
              aria-expanded={barOpen}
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
          aria-hidden={!barOpen}
          onKeyDown={handleFilterBarKeyDown}
        >
          <div className="filter-type-toggle" role="group" aria-label="Show">
            {[
              ['movie', 'Movies'],
              ['tv', 'Shows'],
            ].map(([type, label]) => (
              <button
                key={type}
                type="button"
                className={currentType === type ? 'active' : ''}
                aria-pressed={currentType === type}
                onClick={() => handleSwitchType(type)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="filter-bar-divider" aria-hidden="true" />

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
                  aria-haspopup="menu"
                  data-filter={key}
                  onKeyDown={(e) => handleTriggerKeyDown(e, key)}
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
