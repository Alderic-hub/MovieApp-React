import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUp,
  Play,
  Heart,
  User,
  Layers,
  X,
} from 'lucide-react';
import { getMovieDetails } from '../assets/TMDBmovies';
import '../css/MovieDetails.css';

export default function MovieDetails({ isFavorite = [], onToggle }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    let isMounted = true;
    setLoading(true);
    setError(null);
    setIsOverviewExpanded(false);
    setActiveTrailer(null);

    async function fetchDetails() {
      const data = await getMovieDetails(id);
      if (!isMounted) return;

      if (!data) {
        setError('Could not load movie details.');
      } else {
        setMovie(data);
      }
      setLoading(false);
    }

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Show floating scroll-to-top button after scrolling down
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 360);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close trailer modal with Escape key
  useEffect(() => {
    if (!activeTrailer) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveTrailer(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTrailer]);

  if (loading) {
    return (
      <div className="details-status">
        <div className="details-spinner" />
        <p>Loading movie details...</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="details-status">
        <p>{error || 'Movie not found.'}</p>
        <button className="details-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          <span>Go Back</span>
        </button>
      </div>
    );
  }

  // Images & Logos
  const backdropUrl = movie.backdrop_path
    ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
    : null;

  const titleLogo =
    movie.images?.logos?.find((l) => l.iso_639_1 === 'en') ||
    movie.images?.logos?.[0];

  const titleLogoUrl = titleLogo
    ? `https://image.tmdb.org/t/p/w500${titleLogo.file_path}`
    : null;

  // Certification (US first, then first available)
  const usRelease = movie.release_dates?.results?.find(
    (r) => r.iso_3166_1 === 'US'
  );
  const certification =
    usRelease?.release_dates?.find((d) => d.certification)?.certification ||
    movie.release_dates?.results
      ?.flatMap((r) => r.release_dates)
      ?.find((d) => d.certification)?.certification ||
    null;

  // Director
  const directors =
    movie.credits?.crew?.filter((person) => person.job === 'Director') || [];

  // Formatting Helpers
  const releaseYear = movie.release_date ? movie.release_date.slice(0, 4) : null;

  const formattedReleaseDate = movie.release_date
    ? new Date(movie.release_date + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  const formatRuntime = (minutes) => {
    if (!minutes) return null;
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  };

  const getEndsAtTime = (minutes) => {
    if (!minutes) return null;
    const end = new Date(Date.now() + minutes * 60000);
    return end.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    if (!amount || amount <= 0) return null;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const languageName =
    movie.spoken_languages?.find(
      (lang) => lang.iso_639_1 === movie.original_language
    )?.english_name ||
    (movie.original_language ? movie.original_language.toUpperCase() : null);

  // Cast & Videos
  const cast = movie.credits?.cast?.slice(0, 16) || [];

    const trailers = (movie.videos?.results || [])
        .filter(
        (v) =>
            v.site === 'YouTube' &&
            (v.type === 'Trailer' || v.type === 'Teaser')
        )
        .sort((a, b) => {
        if (a.type === 'Trailer' && b.type !== 'Trailer') return -1;
        if (a.type !== 'Trailer' && b.type === 'Trailer') return 1;
        return Number(b.official) - Number(a.official);
        })
        .slice(0, 3);

  const primaryTrailer = trailers[0] || null;
  const studioLogos =
    movie.production_companies?.filter((c) => c.logo_path).slice(0, 3) || [];

  const isInWatchlist = isFavorite.includes(movie.id);
  const hasLongOverview = (movie.overview?.length || 0) > 220;

  return (
    <div className="movie-details-page">
      {/* Shared Background Layers (Color-adaptive wash + crisp top banner) */}
      {backdropUrl && (
        <>
          <div
            className="details-ambient-bg"
            style={{ backgroundImage: `url(${backdropUrl})` }}
            aria-hidden="true"
          />
          <div
            className="details-top-banner"
            style={{ backgroundImage: `url(${backdropUrl})` }}
            aria-hidden="true"
          />
        </>
      )}

      {/* Unified Foreground Content Container */}
      <div className="details-content-wrapper">
        {/* Hero Content */}
        <section className="details-hero">
          <button
            type="button"
            className="details-back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={17} />
            <span>Back</span>
          </button>

          <div className="details-hero-grid">
            {/* Left Column: Title Logo, Actions, Metadata & Overview */}
            <div className="details-hero-left">
              {titleLogoUrl ? (
                <img
                  src={titleLogoUrl}
                  alt={movie.title}
                  className="details-title-logo"
                />
              ) : (
                <h1 className="details-title">{movie.title}</h1>
              )}

              {movie.genres && movie.genres.length > 0 && (
                <div className="details-genres-inline">
                  {movie.genres.map((genre, index) => (
                    <span key={genre.id}>
                      {index > 0 && <span className="genre-dot"> • </span>}
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="details-actions">
                <button
                  type="button"
                  className="details-play-btn"
                  disabled={!primaryTrailer}
                  onClick={() => primaryTrailer && setActiveTrailer(primaryTrailer)}
                >
                  <Play size={18} fill="#0d0f14" />
                  <span>{primaryTrailer ? 'Play Trailer' : 'No Trailer'}</span>
                </button>

                <button
                  type="button"
                  className={`details-watchlist-btn ${isInWatchlist ? 'active' : ''}`}
                  onClick={() => onToggle(movie.id)}
                  aria-label={
                    isInWatchlist ? 'Remove from Favorites' : 'Add to Favorites'
                  }
                  title={
                    isInWatchlist ? 'Remove from Favorites' : 'Add to Favorites'
                  }
                >
                  <Heart
                    size={20}
                    fill={isInWatchlist ? '#e50914' : 'none'}
                    color={isInWatchlist ? '#e50914' : '#ffffff'}
                  />
                </button>
              </div>

              {/* Metadata Strip */}
              <div className="details-meta-strip">
                {releaseYear && <span>{releaseYear}</span>}
                {movie.runtime > 0 && <span>{formatRuntime(movie.runtime)}</span>}
                {certification && (
                  <span className="details-cert-badge">{certification}</span>
                )}
                <span className="details-inline-rating">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="#f5c518">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}
                </span>
              </div>

              {/* Director */}
              {directors.length > 0 && (
                <p className="details-director">
                  <span className="details-muted-label">Director: </span>
                  {directors.map((d) => d.name).join(', ')}
                </p>
              )}

              {/* Overview with Read More */}
              <div className="details-overview-wrap">
                <p
                  className={`details-overview ${
                    !isOverviewExpanded && hasLongOverview ? 'clamped' : ''
                  }`}
                >
                  {movie.overview || 'No description available for this title.'}
                </p>

                {hasLongOverview && (
                  <button
                    type="button"
                    className="details-read-more"
                    onClick={() => setIsOverviewExpanded((prev) => !prev)}
                  >
                    {isOverviewExpanded ? 'Show Less' : 'Read More'}
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Translucent Glass Specs Card + Studio Logos */}
            <div className="details-hero-right">
              <div className="details-specs-card">
                {movie.runtime > 0 && (
                  <div className="spec-row">
                    <span className="spec-label">Runtime</span>
                    <span className="spec-value">
                      {formatRuntime(movie.runtime)}
                      <span className="spec-sub">
                        {' '}
                        • Ends {getEndsAtTime(movie.runtime)}
                      </span>
                    </span>
                  </div>
                )}

                {languageName && (
                  <div className="spec-row">
                    <span className="spec-label">Language</span>
                    <span className="spec-value">{languageName}</span>
                  </div>
                )}

                {formattedReleaseDate && (
                  <div className="spec-row">
                    <span className="spec-label">Release Date</span>
                    <span className="spec-value">{formattedReleaseDate}</span>
                  </div>
                )}

                {formatCurrency(movie.budget) && (
                  <div className="spec-row">
                    <span className="spec-label">Budget</span>
                    <span className="spec-value">
                      {formatCurrency(movie.budget)}
                    </span>
                  </div>
                )}

                {formatCurrency(movie.revenue) && (
                  <div className="spec-row">
                    <span className="spec-label">Revenue</span>
                    <span className="spec-value">
                      {formatCurrency(movie.revenue)}
                    </span>
                  </div>
                )}

                {movie.belongs_to_collection && (
                  <div className="spec-row spec-collection">
                    <span className="spec-value collection-name">
                      <Layers size={15} />
                      {movie.belongs_to_collection.name}
                    </span>
                  </div>
                )}
              </div>

              {studioLogos.length > 0 && (
                <div className="details-studios">
                  {studioLogos.map((studio) => (
                    <img
                      key={studio.id}
                      src={`https://image.tmdb.org/t/p/w200${studio.logo_path}`}
                      alt={studio.name}
                      title={studio.name}
                      className="studio-logo"
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Horizontal Circular Cast Row */}
        {cast.length > 0 && (
          <section className="details-section">
            <h2 className="details-section-heading">Cast</h2>

            <div className="cast-scroll-row">
              {cast.map((actor) => (
                <div
                  key={actor.credit_id || actor.id}
                  className="cast-circle-item"
                >
                  <div className="cast-avatar">
                    {actor.profile_path ? (
                      <img
                        src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                        alt={actor.name}
                        loading="lazy"
                      />
                    ) : (
                      <div className="cast-avatar-fallback">
                        <User size={38} />
                      </div>
                    )}
                  </div>
                  <p className="cast-actor-name">{actor.name}</p>
                  <p className="cast-role-name">{actor.character}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Horizontal Trailers Row */}
        {trailers.length > 0 && (
          <section className="details-section">
            <h2 className="details-section-heading">Trailers</h2>

            <div className="trailers-scroll-row">
              {trailers.map((video) => (
                <div
                  key={video.id}
                  className="trailer-card"
                  onClick={() => setActiveTrailer(video)}
                >
                  <img
                    src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                    alt={video.name}
                    loading="lazy"
                  />
                  <div className="trailer-card-overlay">
                    <div className="trailer-play-badge">
                      <Play size={16} fill="#0d0f14" />
                    </div>
                    <p className="trailer-title">{video.name}</p>
                    <span className="trailer-type">{video.type}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* YouTube Trailer Modal */}
      {activeTrailer && (
        <div
          className="trailer-modal-backdrop"
          onClick={() => setActiveTrailer(null)}
        >
          <div
            className="trailer-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="trailer-modal-header">
              <span>{activeTrailer.name}</span>
              <button
                type="button"
                className="trailer-modal-close"
                onClick={() => setActiveTrailer(null)}
                aria-label="Close trailer"
              >
                <X size={20} />
              </button>
            </div>
            <div className="trailer-iframe-wrap">
              <iframe
                src={`https://www.youtube.com/embed/${activeTrailer.key}?autoplay=1&rel=0`}
                title={activeTrailer.name}
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating Scroll-to-Top Button */}
      {showScrollTop && (
        <button
          type="button"
          className="details-scroll-top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
}