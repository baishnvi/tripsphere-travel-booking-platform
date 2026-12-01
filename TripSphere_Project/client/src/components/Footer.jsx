import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <p className="footer-brand">TripSphere</p>
          <p className="footer-copy">
            Handpicked journeys, honest itineraries and a booking flow that takes seconds.
          </p>
        </div>
        <div className="footer-links">
          <Link to="/trips">Explore trips</Link>
          <Link to="/bookings">My bookings</Link>
          <Link to="/register">Create account</Link>
        </div>
      </div>
      <p className="footer-legal">© {new Date().getFullYear()} TripSphere. Built for wanderers.</p>
    </footer>
  );
}
