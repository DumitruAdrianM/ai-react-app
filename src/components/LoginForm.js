import React, { useState } from 'react';
import './LoginForm.css';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }
      localStorage.setItem('jwt', data.token);
      setLoading(false);
      setError(null);
    } catch (err) {
      setLoading(false);
      setError(err.message || 'Login failed');
      localStorage.removeItem('jwt');
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        value={email}
        autoComplete="username"
        onChange={e => setEmail(e.target.value)}
        disabled={loading}
        required
        placeholder="Enter email"
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        type="password"
        value={password}
        autoComplete="current-password"
        onChange={e => setPassword(e.target.value)}
        disabled={loading}
        required
        placeholder="Enter password"
      />
      {error && <div className="error" role="alert">{error}</div>}
      <button type="submit" disabled={loading || !email || !password}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}

export default LoginForm;
