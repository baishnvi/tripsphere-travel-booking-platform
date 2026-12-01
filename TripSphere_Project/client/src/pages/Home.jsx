import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import TripCard from '../components/TripCard';
import { EmptyState, Loader } from '../components/Feedback';

const PERKS = [
  {
    title: 'Curated, not crowded',
    copy: 'Every itinerary is hand-checked by people who actually walked the trail, swam the cove and ate at the corner stall.',
    icon: '🗺️'
  },
  {
    title: 'Live availability',
    copy: 'Spot counts update the moment someone books, so the trip you see is the trip you can still join.',
    icon: '🎟️'
  },
  {
    title: 'No surprise fees',
    copy: 'The price you see covers the whole itinerary. Cancel from your dashboard any time before departure.',
    icon: '💳'
  }
];

export default function Home() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api('/trips', { auth: false })
      .then((data) => active && setTrips(Array.isArray(data) ? data : []))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const featured = useMemo(() => trips.slice(0, 3), [trips]);
  const destinations = useMemo(
    () => new Set(trips.map((trip) => trip.destination)).size,
    [trips]
  );

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/trips?q=${encodeURIComponent(trimmed)}` : '/trips');
  };

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow eyebrow-light">Small groups · Real itineraries</p>
          <h1>
            Go somewhere that <span className="accent">actually</span> moves you.
          </h1>
          <p className="hero-sub">
            TripSphere gathers thoughtfully planned adventures — mountain ridges, island
            crossings, desert nights — and makes booking one take less than a minute.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <span className="search-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
                <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </span>
            <input
              type="search"
              placeholder="Search a destination, e.g. Iceland"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search destinations"
            />
            <button type="submit" className="btn btn-primary">
              Find trips
            </button>
          </form>

          <div className="hero-stats">
            <div>
              <strong>{trips.length}</strong>
              <span>trips live</span>
            </div>
            <div>
              <strong>{destinations}</strong>
              <span>destinations</span>
            </div>
            <div>
              <strong>1 min</strong>
              <span>to book</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Featured journeys</p>
            <h2>Leaving soon</h2>
          </div>
          <Link to="/trips" className="text-link">
            Browse all trips →
          </Link>
        </div>

        {loading && <Loader label="Loading trips…" />}
        {!loading && error && (
          <EmptyState
            title="We couldn't load trips"
            message={error}
            action={
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                Try again
              </button>
            }
          />
        )}
        {!loading && !error && featured.length === 0 && (
          <EmptyState
            title="No trips yet"
            message="Be the first to list a journey on TripSphere."
            action={
              <Link to="/trips/new" className="btn btn-primary">
                List a trip
              </Link>
            }
          />
        )}
        {!loading && !error && featured.length > 0 && (
          <div className="trip-grid">
            {featured.map((trip) => (
              <TripCard key={trip._id} trip={trip} />
            ))}
          </div>
        )}
      </section>

      <section className="section section-alt">
        <div className="section-head centered">
          <div>
            <p className="eyebrow">Why TripSphere</p>
            <h2>Built for the way you actually travel</h2>
          </div>
        </div>
        <div className="perk-grid">
          {PERKS.map((perk) => (
            <article className="perk" key={perk.title}>
              <span className="perk-icon" aria-hidden="true">
                {perk.icon}
              </span>
              <h3>{perk.title}</h3>
              <p>{perk.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta">
        <div>
          <h2>Lead a trip. Fill every seat.</h2>
          <p>
            Publish your itinerary in minutes, keep an eye on spots and let TripSphere handle
            the booking bookkeeping.
          </p>
        </div>
        <Link to="/trips/new" className="btn btn-primary btn-lg">
          List your trip
        </Link>
      </section>
    </div>
  );
}
