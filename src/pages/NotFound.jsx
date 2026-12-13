import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="Movie-row_and_heading not-found">
      <h2 className="heading">Page not found</h2>
      <div className="row-status">
        <p>We couldn't find the page you were looking for.</p>
        <Link to="/" className="row-link">
          Back to home
        </Link>
      </div>
    </section>
  );
}
