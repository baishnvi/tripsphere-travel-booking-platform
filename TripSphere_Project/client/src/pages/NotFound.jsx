import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page-center not-found">
      <p className="eyebrow">404</p>
      <h1>This trail doesn't exist</h1>
      <p className="muted">The page you were looking for has moved on — much like a good traveller.</p>
      <Link to="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
