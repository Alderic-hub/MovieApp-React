import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Info, Play, Plus, Star } from 'lucide-react';
import useBackdropTints from '../hooks/useBackdropTints';
import { backdropUrl, favKey } from '../utils/media';
import { setPageTint } from '../utils/color';
import '../css/Hero.css';

const SLIDE_MS = 7000;

// Full-width banner that rotates through its slides and never pauses.
// A timeout (not the CSS animation) advances the slide, so the timing can't
// stall; the active dot's fill animation is purely the visual countdown and
// restarts together with the timeout. The next banner is preloaded so the
// cross-fade never shows a half-loaded image. The page background is tinted
// with the current slide's colour, switching in the same commit as the slide.
export default function Hero({ slides, loading, error, favoriteIds, onToggle }) {
  const [index, setIndex] = useState(0);
  const preloaded = useRef(new Map());
  // Banner URLs that finished loading. A slide only requests its image once it
  // is active or preloaded, so six full-size banners don't compete on load.
  const [loadedUrls, setLoadedUrls] = useState(() => new Set());

  const count = slides.length;
  const active = count ? Math.min(index, count - 1) : 0;
  const slide = slides[active];

  const tints = useBackdropTints(loading ? null : slides);
  // undefined = not known yet (keep the current tint), null = no usable colour
  const tint = loading ? undefined : count ? tints[active] : null;

  // Runs before paint, in the same commit as the slide change, so the tint
  // starts fading exactly when the banner does.
  useLayoutEffect(() => {
    if (tint !== undefined) setPageTint(tint);
  }, [tint]);

  // Advance after SLIDE_MS. Re-armed whenever the slide changes (including a
  // click on a dot), so a manual jump always gets a full interval.
  useEffect(() => {
    if (count < 2) return;
    const timer = setTimeout(() => setIndex((active + 1) % count), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [active, count]);

  // Preload (and decode) the current banner and the next two.
  useEffect(() => {
    for (let step = 0; step <= 2; step += 1) {
      const target = slides[(active + step) % (count || 1)];
      if (!target) continue;
      const url = backdropUrl(target.backdrop);
      if (preloaded.current.has(url)) continue;
      const img = new Image();
      img.src = url;
      preloaded.current.set(url, img); // keep a reference
      const markLoaded = () =>
        setLoadedUrls((prev) => (prev.has(url) ? prev : new Set(prev).add(url)));
      if (img.decode) img.decode().then(markLoaded, markLoaded);
      else img.onload = markLoaded;
    }
  }, [slides, active, count]);

  if (loading) {
    return <div className="hero hero-skeleton" aria-busy="true" aria-label="Loading featured titles" />;
  }

  // Nothing to feature (or TMDB failed): collapse the hero but keep space for
  // the floating navbar.
  if (error || !slide) return <div className="hero-empty" />;

  const year = slide.date ? slide.date.slice(0, 4) : null;
  const detailsPath = `/${slide.type}/${slide.id}`;
  const saved = favoriteIds.includes(favKey(slide.type, slide.id));

  return (
    <section
      className="hero"
      aria-roledescription="carousel"
      aria-label="Featured titles"
    >
      <div className="hero-backdrops" aria-hidden="true">
        {slides.map((s, i) => {
          const url = backdropUrl(s.backdrop);
          const show = i === active || loadedUrls.has(url);
          return (
            <div
              key={`${s.type}-${s.id}`}
              className={`hero-backdrop ${i === active ? 'active' : ''}`}
              style={show ? { backgroundImage: `url(${url})` } : undefined}
            />
          );
        })}
      </div>

      <div className="hero-content" key={`${slide.type}-${slide.id}`}>
        {slide.logo ? (
          <img
            className="hero-logo"
            src={`https://image.tmdb.org/t/p/w500${slide.logo}`}
            alt={slide.title}
          />
        ) : (
          <h1 className="hero-title">{slide.title}</h1>
        )}

        <div className="hero-meta">
          {slide.rating > 0 && (
            <span className="hero-rating">
              <Star size={14} fill="#f5c518" color="#f5c518" />
              {slide.rating.toFixed(1)}
            </span>
          )}
          {year && <span>{year}</span>}
          <span className="hero-kind">{slide.type === 'tv' ? 'Series' : 'Movie'}</span>
          {slide.genre && <span>{slide.genre}</span>}
        </div>

        {slide.overview && <p className="hero-overview">{slide.overview}</p>}

        <div className="hero-actions">
          <Link to={detailsPath} state={{ play: true }} className="hero-play">
            <Play size={17} fill="#0d0f14" />
            <span>Play</span>
          </Link>
          <button
            type="button"
            className={`hero-circle-btn ${saved ? 'active' : ''}`}
            onClick={() => onToggle(slide.type, slide.id)}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from My List' : 'Add to My List'}
            title={saved ? 'Remove from My List' : 'Add to My List'}
          >
            {saved ? <Check size={19} /> : <Plus size={19} />}
          </button>
          <Link
            to={detailsPath}
            className="hero-circle-btn"
            aria-label={`More info about ${slide.title}`}
            title="More info"
          >
            <Info size={19} />
          </Link>
        </div>
      </div>

      {count > 1 && (
        <div className="hero-dots" role="tablist" aria-label="Choose featured title">
          {slides.map((s, i) => (
            <button
              key={`${s.type}-${s.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Show ${s.title}`}
              className={`hero-dot ${i === active ? 'active' : ''}`}
              onClick={() => setIndex(i)}
            >
              {i === active && (
                <span
                  className="hero-dot-fill"
                  style={{ animationDuration: `${SLIDE_MS}ms` }}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
