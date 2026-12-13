import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import Rating from './Rating';
import '../css/Card.css';

export default function Card({
  id,
  type = 'movie',
  title,
  rating,
  releaseDate,
  posterPath,
}) {
  const formattedRating =
    typeof rating === 'number' && rating > 0 ? rating.toFixed(1) : 'N/A';
  const releaseYear = releaseDate ? releaseDate.slice(0, 4) : null;

  return (
    <Link to={`/${type}/${id}`} className="card" aria-label={title}>
      {posterPath ? (
        <img
          src={`https://image.tmdb.org/t/p/w500${posterPath}`}
          alt={title}
          width="207"
          height="310"
          loading="lazy"
        />
      ) : (
        <div className="card-placeholder" aria-hidden="true">
          <Film size={34} strokeWidth={1.6} />
          <span>{title}</span>
        </div>
      )}

      <div className="card-hover-overlay">
        <div className="card-play-circle" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="#0d0f14">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
        </div>

        <h3 className="card-title">{title}</h3>

        <div className="card-meta">
          {releaseYear && <span className="card-year">{releaseYear}</span>}
          <Rating rating={formattedRating} />
        </div>
      </div>
    </Link>
  );
}
