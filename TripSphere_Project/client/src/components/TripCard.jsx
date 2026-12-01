import { Link } from 'react-router-dom';
import { money, shortDate } from '../api';

export default function TripCard({ trip }) {
  const soldOut = Number(trip.availableSpots) <= 0;

  return (
    <article className="trip-card">
      <Link to={`/trips/${trip._id}`} className="trip-media" aria-label={trip.title}>
        <div className="trip-media-fallback" aria-hidden="true" />
        <img
          src={trip.image}
          alt={trip.title}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
        <span className="trip-badge">{trip.duration}</span>
        <span className={`chip ${soldOut ? 'chip-danger' : 'chip-soft'}`}>
          {soldOut ? 'Sold out' : `${trip.availableSpots} spots left`}
        </span>
      </Link>

      <div className="trip-body">
        <p className="eyebrow">{trip.destination}</p>
        <h3>
          <Link to={`/trips/${trip._id}`}>{trip.title}</Link>
        </h3>
        <p className="trip-desc">{trip.description}</p>
        <div className="trip-meta">
          <span className="price">{money(trip.price)}</span>
          <span className="muted">per person</span>
        </div>
        <p className="trip-date">Departs {shortDate(trip.startDate)}</p>
        <Link to={`/trips/${trip._id}`} className="btn btn-outline btn-block">
          View trip
        </Link>
      </div>
    </article>
  );
}
