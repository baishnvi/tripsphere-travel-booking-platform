import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api, money, shortDate } from '../api';
import { useAuth } from '../context/AuthContext';
import { EmptyState, Loader } from '../components/Feedback';

export default function TripDetail() {
  const { id } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [booking, setBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api(`/trips/${id}`, { auth: false })
      .then((data) => {
        if (!active) return;
        setTrip(data);
        setLoadError('');
      })
      .catch((err) => active && setLoadError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  const itineraryLines = useMemo(() => {
    if (!trip?.itinerary) return [];
    return trip.itinerary
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }, [trip]);

  if (loading) return <Loader label="Loading trip…" />;

  if (loadError) {
    return (
      <div className="page">
        <EmptyState
          title="Trip not available"
          message={loadError}
          action={
            <Link to="/trips" className="btn btn-primary">
              Back to all trips
            </Link>
          }
        />
      </div>
    );
  }

  if (!trip) return null;

  const availableSpots = Number(trip.availableSpots) || 0;
  const soldOut = availableSpots <= 0;
  const maxQuantity = Math.max(1, Math.min(availableSpots, 10));
  const total = Number(trip.price) * quantity;

  const handleBook = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    setSubmitting(true);
    try {
      const data = await api('/bookings', {
        method: 'POST',
        body: { tripId: trip._id, quantity }
      });
      setBooking(data.booking);
      setTrip((current) => ({ ...current, availableSpots: data.remainingSpots }));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/login', { state: { from: location.pathname } });
      } else {
        setFormError(err.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <Link to="/trips" className="back-link">
        ← All trips
      </Link>

      <div className="detail-layout">
        <div className="detail-main">
          <div className="detail-hero">
            <div className="trip-media-fallback" aria-hidden="true" />
            <img
              src={trip.image}
              alt={trip.title}
              onError={(event) => {
                event.currentTarget.style.display = 'none';
              }}
            />
            <div className="detail-hero-overlay">
              <span className="chip chip-light">{trip.duration}</span>
              <span className={`chip ${soldOut ? 'chip-danger' : 'chip-light'}`}>
                {soldOut ? 'Sold out' : `${availableSpots} spots left`}
              </span>
            </div>
          </div>

          <p className="eyebrow">{trip.destination}</p>
          <h1 className="detail-title">{trip.title}</h1>
          <p className="detail-lede">{trip.description}</p>

          <div className="fact-strip">
            <div>
              <span>Departs</span>
              <strong>{shortDate(trip.startDate)}</strong>
            </div>
            <div>
              <span>Returns</span>
              <strong>{shortDate(trip.endDate)}</strong>
            </div>
            <div>
              <span>Group size</span>
              <strong>{trip.capacity} travellers</strong>
            </div>
            <div>
              <span>Price</span>
              <strong>{money(trip.price)} pp</strong>
            </div>
          </div>

          {Array.isArray(trip.highlights) && trip.highlights.length > 0 && (
            <section className="detail-section">
              <h2>Highlights</h2>
              <ul className="highlight-list">
                {trip.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </section>
          )}

          <section className="detail-section">
            <h2>Day by day</h2>
            <ol className="itinerary">
              {itineraryLines.map((line, index) => (
                <li key={`${index}-${line.slice(0, 12)}`}>
                  <span className="itinerary-index">{index + 1}</span>
                  <p>{line}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="booking-card">
          {booking ? (
            <div className="booking-success">
              <span className="success-mark" aria-hidden="true">
                ✓
              </span>
              <h2>You're going!</h2>
              <p>
                Your spot on <strong>{trip.title}</strong> is confirmed. Reference{' '}
                <code>{String(booking._id).slice(-8).toUpperCase()}</code>.
              </p>
              <p className="muted">{quantity} traveller(s) · {money(total)}</p>
              <Link to="/bookings" className="btn btn-primary btn-block">
                View my bookings
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-block"
                onClick={() => {
                  setBooking(null);
                  setQuantity(1);
                }}
              >
                Book more spots
              </button>
            </div>
          ) : (
            <form onSubmit={handleBook}>
              <p className="eyebrow">Reserve your place</p>
              <p className="booking-price">
                {money(trip.price)} <span className="muted">/ person</span>
              </p>

              <label className="field">
                <span>Travellers</span>
                <input
                  type="number"
                  min={1}
                  max={maxQuantity}
                  value={quantity}
                  disabled={soldOut}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    if (Number.isNaN(next)) return;
                    setQuantity(Math.min(Math.max(1, next), maxQuantity));
                  }}
                />
              </label>

              <div className="booking-row">
                <span>Total</span>
                <strong>{money(total)}</strong>
              </div>

              {formError && <p className="form-error">{formError}</p>}

              {!user && (
                <p className="booking-note">
                  You'll be asked to log in before the booking is created.
                </p>
              )}

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={soldOut || submitting}>
                {soldOut ? 'Sold out' : submitting ? 'Booking…' : user ? 'Confirm booking' : 'Log in to book'}
              </button>

              <p className="booking-note">Free cancellation from your dashboard until departure.</p>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
