import { useNavigate } from 'react-router-dom'
import "../css/Card.css"
import Rating from './Rating'

export default function Card(props) {
    const navigate = useNavigate();

    const handleCardClick = () => {
        if (props.id) {
            navigate(`/movie/${props.id}`);
        }
    };

    const formattedRating = typeof props.rating === 'number'
        ? props.rating.toFixed(1)
        : 'N/A';

    const releaseYear = props.releaseDate
        ? props.releaseDate.slice(0, 4)
        : null;

    return (
        <div className="card" onClick={handleCardClick}>
            <img src={props.url} alt={props.title} />

            <div className="card-hover-overlay">
                <div className="card-play-circle" aria-hidden="true">
                    <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="#0d0f14"
                    >
                        <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                </div>

                <h3 className="card-title">{props.title}</h3>

                <div className="card-meta">
                    {releaseYear && (
                        <span className="card-year">{releaseYear}</span>
                    )}
                    <Rating rating={formattedRating} />
                </div>
            </div>
        </div>
    )
}