// src/Login.js
import React, { useState } from 'react';

// Props: onLogin(token)
export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) {
        let data = {};
        try { data = await res.json(); } catch {}
        throw new Error(data.message || 'Invalid credentials');
      }
      const data = await res.json();
      if (onLogin) onLogin(data.token);
    } catch (e) {
      setError(e.message);
      setLoading(false);
      return;
    }
    // Purposefully delay resetting loading to false until after onLogin
    setLoading(false);
  }

  // Reset form state every mount (so after logout, button is enabled)
  React.useEffect(() => {
    setUsername('');
    setPassword('');
    setError(null);
    setLoading(false);
  }, []);

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 32, background: '#fff', borderRadius: 4 }}>
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="login-username">Username
            <input
              id="login-username"
              autoFocus
              value={username}
              name="username"
              autoComplete="username"
              onChange={e => setUsername(e.target.value)}
              disabled={loading}
              style={{ width: '100%', fontSize: 18, padding: 8, marginTop: 4 }}
            />
          </label>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label htmlFor="login-password">Password
            <input
              id="login-password"
              type="password"
              value={password}
              name="password"
              autoComplete="current-password"
              onChange={e => setPassword(e.target.value)}
              disabled={loading}
              style={{ width: '100%', fontSize: 18, padding: 8, marginTop: 4 }}
            />
          </label>
        </div>
        {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}
        <button
          type="submit"
          disabled={loading}
          style={{ fontSize: 18, width: '100%' }}
          aria-busy={loading ? 'true' : undefined}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}
