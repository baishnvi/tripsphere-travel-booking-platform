import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import TripCard from '../components/TripCard';
import { EmptyState, Loader } from '../components/Feedback';

export default function Trips() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('soonest');

  const query = searchParams.get('q') || '';
  const [term, setTerm] = useState(query);
  const duration = searchParams.get('duration') || '';

  useEffect(() => {
    setTerm(query);
  }, [query]);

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

  const durations = useMemo(
    () => Array.from(new Set(trips.map((trip) => trip.duration))).sort(),
    [trips]
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = trips.filter((trip) => {
      const matchesTerm =
        !needle ||
        `${trip.title} ${trip.destination} ${trip.description}`.toLowerCase().includes(needle);
      const matchesDuration = !duration || trip.duration === duration;
      return matchesTerm && matchesDuration;
    });

    return filtered.sort((a, b) => {
      if (sort === 'price-low') return a.price - b.price;
      if (sort === 'price-high') return b.price - a.price;
      return new Date(a.startDate) - new Date(b.startDate);
    });
  }, [trips, query, duration, sort]);

  const updateParams = (next) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(next).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    setSearchParams(params, { replace: true });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    updateParams({ q: term.trim() });
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <p className="eyebrow">The catalogue</p>
          <h1>Find your next trip</h1>
          <p className="page-sub">
            {loading ? 'Loading journeys…' : `${visible.length} journey${visible.length === 1 ? '' : 's'} matching your filters`}
          </p>
        </div>
        <Link to="/trips/new" className="btn btn-primary">
          + List a trip
        </Link>
      </div>

      <div className="filters">
        <form className="filter-search" onSubmit={handleSearch}>
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search destination or trip name"
            aria-label="Search trips"
          />
          <button type="submit" className="btn btn-dark">
            Search
          </button>
        </form>

        <label className="select-wrap">
          <span className="sr-only">Duration</span>
          <select value={duration} onChange={(event) => updateParams({ duration: event.target.value })}>
            <option value="">Any duration</option>
            {durations.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <label className="select-wrap">
          <span className="sr-only">Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="soonest">Departing soonest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>

        {(query || duration) && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setTerm('');
              setSearchParams({}, { replace: true });
            }}
          >
            Clear filters
          </button>
        )}
      </div>

      {loading && <Loader label="Loading trips…" />}

      {!loading && error && (
        <EmptyState title="Something went wrong" message={error} />
      )}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          title="No trips match that"
          message="Try a different destination, clear the filters, or list a journey of your own."
          action={
            <Link to="/trips/new" className="btn btn-primary">
              List a trip
            </Link>
          }
        />
      )}

      {!loading && !error && visible.length > 0 && (
        <div className="trip-grid">
          {visible.map((trip) => (
            <TripCard key={trip._id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  );
}
