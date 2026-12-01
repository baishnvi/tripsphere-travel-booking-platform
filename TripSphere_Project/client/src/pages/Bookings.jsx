import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, money, shortDate } from '../api';
import { EmptyState, Loader } from '../components/Feedback';

const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled'
};

export default function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [workingId, setWorkingId] = useState('');

  const load = () => {
    setLoading(true);
    api('/bookings')
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const totals = useMemo(() => {
    const active = bookings.filter((booking) => booking.status !== 'cancelled');
    return {
      count: active.length,
      spend: active.reduce((sum, booking) => sum + Number(booking.totalPrice || 0), 0)
    };
  }, [bookings]);

  const cancelBooking = async (id) => {
    setWorkingId(id);
    try {
      const data = await api(`/bookings/${id}/cancel`, { method: 'PUT' });
      setBookings((current) =>
        current.map((booking) => (booking._id === id ? { ...booking, ...data.booking } : booking))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setWorkingId('');
    }
  };

  if (loading) return <Loader label="Loading your bookings…" />;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">Your dashboard</p>
          <h1>My bookings</h1>
          <p className="page-sub">
            {totals.count} active booking{totals.count === 1 ? '' : 's'} · {money(totals.spend)} committed
          </p>
        </div>
        <Link to="/trips" className="btn btn-primary">
          Find another trip
        </Link>
      </div>

      {error && <p className="form-error">{error}</p>}

      {bookings.length === 0 && (
        <EmptyState
          title="No bookings yet"
          message="Browse the catalogue and reserve a spot — it only takes a minute."
          action={
            <Link to="/trips" className="btn btn-primary">
              Explore trips
            </Link>
          }
        />
      )}

      {bookings.length > 0 && (
        <div className="booking-list">
          {bookings.map((booking) => {
            const trip = booking.trip;
            const cancelled = booking.status === 'cancelled';
            return (
              <article className={`booking-item ${cancelled ? 'is-cancelled' : ''}`} key={booking._id}>
                <div className="booking-thumb">
                  {trip?.image ? (
                    <img
                      src={trip.image}
                      alt={trip.title}
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : null}
                </div>

                <div className="booking-info">
                  <div className="booking-title-row">
                    <h3>{trip?.title || 'Trip removed'}</h3>
                    <span className={`status status-${booking.status}`}>
                      {STATUS_LABEL[booking.status] || booking.status}
                    </span>
                  </div>
                  <p className="muted">
                    {trip ? `${trip.destination} · departs ${shortDate(trip.startDate)}` : 'This trip is no longer listed.'}
                  </p>
                  <p className="booking-meta">
                    {booking.quantity} traveller{booking.quantity === 1 ? '' : 's'} ·{' '}
                    <strong>{money(booking.totalPrice)}</strong> · ref{' '}
                    <code>{String(booking._id).slice(-8).toUpperCase()}</code>
                  </p>
                </div>

                <div className="booking-actions">
                  {trip && (
                    <Link to={`/trips/${trip._id}`} className="btn btn-ghost btn-sm">
                      View trip
                    </Link>
                  )}
                  {!cancelled && (
                    <button
                      type="button"
                      className="btn btn-danger-ghost btn-sm"
                      disabled={workingId === booking._id}
                      onClick={() => cancelBooking(booking._id)}
                    >
                      {workingId === booking._id ? 'Cancelling…' : 'Cancel'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
