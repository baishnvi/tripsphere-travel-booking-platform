import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

const DURATIONS = ['3 days', '5 days', '7 days', '10 days', '2 weeks', '1 month'];

const iso = (date) => date.toISOString().slice(0, 10);
const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return iso(date);
};

export default function NewTrip() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    destination: '',
    description: '',
    price: '',
    duration: '5 days',
    startDate: daysFromNow(30),
    endDate: daysFromNow(35),
    capacity: '12',
    image: '',
    highlights: '',
    itinerary: ''
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setError('The return date must be after the departure date.');
      return;
    }

    setBusy(true);
    try {
      const data = await api('/trips', {
        method: 'POST',
        body: {
          title: form.title.trim(),
          destination: form.destination.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          duration: form.duration,
          startDate: form.startDate,
          endDate: form.endDate,
          capacity: Number(form.capacity),
          image: form.image.trim() || undefined,
          highlights: form.highlights
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean),
          itinerary: form.itinerary.trim()
        }
      });
      navigate(`/trips/${data.trip._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page narrow-page">
      <p className="eyebrow">Publish a journey</p>
      <h1>List a trip</h1>
      <p className="page-sub">
        Fill in the essentials — travellers will see this page exactly as you write it.
      </p>

      {error && <p className="form-error">{error}</p>}

      <form className="form card-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label className="field">
            <span>Trip title</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Iceland Ring Road in 7 days"
              maxLength={100}
              required
            />
          </label>
          <label className="field">
            <span>Destination</span>
            <input
              name="destination"
              value={form.destination}
              onChange={handleChange}
              placeholder="Reykjavík, Iceland"
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Description</span>
          <textarea
            name="description"
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="A short pitch that makes people want to pack a bag."
            required
          />
        </label>

        <div className="form-row">
          <label className="field">
            <span>Price per person (USD)</span>
            <input
              name="price"
              type="number"
              min="0"
              step="1"
              value={form.price}
              onChange={handleChange}
              placeholder="1499"
              required
            />
          </label>
          <label className="field">
            <span>Duration</span>
            <select name="duration" value={form.duration} onChange={handleChange}>
              {DURATIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Capacity</span>
            <input
              name="capacity"
              type="number"
              min="1"
              value={form.capacity}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <div className="form-row">
          <label className="field">
            <span>Departure date</span>
            <input
              name="startDate"
              type="date"
              value={form.startDate}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            <span>Return date</span>
            <input
              name="endDate"
              type="date"
              value={form.endDate}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <label className="field">
          <span>Cover image URL (optional)</span>
          <input
            name="image"
            type="url"
            value={form.image}
            onChange={handleChange}
            placeholder="https://images.example.com/iceland.jpg"
          />
        </label>

        <label className="field">
          <span>Highlights (comma separated)</span>
          <input
            name="highlights"
            value={form.highlights}
            onChange={handleChange}
            placeholder="Glacier hike, Hot springs, Northern lights"
          />
        </label>

        <label className="field">
          <span>Itinerary (one line per day)</span>
          <textarea
            name="itinerary"
            rows={6}
            value={form.itinerary}
            onChange={handleChange}
            placeholder={'Day 1 — Arrive in Reykjavík and settle in\nDay 2 — Golden Circle and Secret Lagoon\nDay 3 — South coast waterfalls'}
            required
          />
        </label>

        <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
          {busy ? 'Publishing…' : 'Publish trip'}
        </button>
      </form>
    </div>
  );
}
