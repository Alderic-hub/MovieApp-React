import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Card from './Card';
import { loadRow } from '../services/tmdb';
import { getDate, getTitle, getType } from '../utils/media';
import '../css/ContentRow.css';

const SKELETON_COUNT = 8;

// A single-line, horizontally scrolling row of posters. Its titles are only
// requested once the row is near the viewport, so the Home page doesn't fire
// every request at once.
//
// `row` describes what to load (see constants/rows.js). Pass `heading` to
// replace the plain title text (used for the provider picker rows).
export default function ContentRow({ row, title, heading, to }) {
  const sectionRef = useRef(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState({ key: null, items: [], error: false });
  const [attempt, setAttempt] = useState(0);
  const rowRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const key = `${JSON.stringify(row)}#${attempt}`;

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '500px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    if (!near) return;
    let ignore = false;
    loadRow(row)
      .then((items) => {
        if (!ignore) setLoaded({ key, items, error: false });
      })
      .catch((error) => {
        console.error(error);
        if (!ignore) setLoaded({ key, items: [], error: true });
      });
    return () => {
      ignore = true;
    };
    // `key` already encodes `row` and `attempt`
  }, [near, key]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = loaded.key === key;
  const loading = !ready;
  const items = ready ? loaded.items : [];
  const error = ready && loaded.error;

  const rowShown = !error;
  const itemCount = items.length;

  // Left / right arrows: track whether the row can scroll either way
  // (on scroll, on resize and when posters arrive).
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const start = row.scrollLeft <= 2;
      const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 2;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
      // A focused arrow that just disappeared would drop keyboard focus
      if (start && document.activeElement === leftRef.current) rightRef.current?.focus();
      if (end && document.activeElement === rightRef.current) leftRef.current?.focus();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    row.addEventListener('scroll', schedule, { passive: true });
    const observer = new ResizeObserver(schedule);
    observer.observe(row);
    return () => {
      row.removeEventListener('scroll', schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [rowShown, itemCount]);

  const scrollRow = (direction) => {
    const row = rowRef.current;
    if (!row) return;
    row.scrollBy({ left: direction * row.clientWidth * 0.8, behavior: 'smooth' });
  };

  // A finished, empty row is hidden instead of showing a blank strip.
  if (ready && !error && items.length === 0) return null;

  const label = heading || title;

  return (
    <section className="Movie-row_and_heading content-row" ref={sectionRef}>
      <h2 className="heading content-row-heading">
        {to ? (
          <Link to={to} className="content-row-link">
            {label}
            <ChevronRight size={18} strokeWidth={2.4} />
          </Link>
        ) : (
          label
        )}
      </h2>

      {error ? (
        <div className="row-status row-error" role="alert">
          <p>Couldn&apos;t load this row.</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      ) : (
        <div className="scroll-row-wrap">
          <button
            type="button"
            ref={leftRef}
            className="row-arrow row-arrow-left"
            onClick={() => scrollRow(-1)}
            disabled={edges.start}
            aria-label={`Scroll ${typeof label === 'string' ? label : 'row'} left`}
          >
            <ChevronLeft size={22} strokeWidth={2.4} />
          </button>
          <div className="scroll-row" ref={rowRef}>
            {items.map((item) => (
              <Card
                key={`${getType(item, row.type)}-${item.id}`}
                id={item.id}
                type={getType(item, row.type)}
                title={getTitle(item)}
                rating={item.vote_average}
                releaseDate={getDate(item)}
                posterPath={item.poster_path}
              />
            ))}
            {loading &&
              Array.from({ length: SKELETON_COUNT }, (_, i) => (
                <div key={i} className="card card-skeleton" aria-hidden="true" />
              ))}
          </div>
          <button
            type="button"
            ref={rightRef}
            className="row-arrow row-arrow-right"
            onClick={() => scrollRow(1)}
            disabled={edges.end}
            aria-label={`Scroll ${typeof label === 'string' ? label : 'row'} right`}
          >
            <ChevronRight size={22} strokeWidth={2.4} />
          </button>
        </div>
      )}
    </section>
  );
}
