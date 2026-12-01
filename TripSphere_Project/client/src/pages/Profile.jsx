import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, shortDate } from '../api';

export default function Profile() {
  const { user, refresh } = useAuth();
  const [bio, setBio] = useState(user?.profile?.bio || '');
  const [avatar, setAvatar] = useState(user?.profile?.avatar || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api('/users/profile', { method: 'PUT', body: { bio, avatar } });
      await refresh();
      setMessage('Profile saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!user) return null;

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  return (
    <div className="page narrow-page">
      <p className="eyebrow">Account</p>
      <h1>Your profile</h1>

      <div className="profile-card">
        <div className="profile-head">
          <div className="avatar avatar-lg">
            {avatar ? (
              <img
                src={avatar}
                alt={user.name}
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              initials
            )}
          </div>
          <div>
            <h2>{user.name}</h2>
            <p className="muted">{user.email}</p>
            <p className="chip chip-soft">
              {user.role === 'admin' ? 'Admin' : 'Traveller'} · joined {shortDate(user.createdAt)}
            </p>
          </div>
        </div>

        {message && <p className="form-success">{message}</p>}
        {error && <p className="form-error">{error}</p>}

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span>Short bio</span>
            <textarea
              rows={3}
              maxLength={200}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              placeholder="Two truths and a travel dream…"
            />
            <small className="muted">{bio.length}/200 characters</small>
          </label>

          <label className="field">
            <span>Avatar image URL (optional)</span>
            <input
              type="url"
              value={avatar}
              onChange={(event) => setAvatar(event.target.value)}
              placeholder="https://example.com/photo.jpg"
            />
          </label>

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
