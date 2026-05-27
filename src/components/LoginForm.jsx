import React, { useState } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password })
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data && data.message ? data.message : 'Login failed.');
        setLoading(false);
        localStorage.removeItem('jwt');
        return;
      }
      if (data && data.token) {
        localStorage.setItem('jwt', data.token);
        setError('');
      } else {
        setError('Missing token in response.');
        localStorage.removeItem('jwt');
      }
      setLoading(false);
    } catch (e) {
      setError('Login failed.');
      setLoading(false);
      localStorage.removeItem('jwt');
    }
  };

  const valid = EMAIL_REGEX.test(email) && password.length > 0 && !loading;

  return (
    <form className="login-form" onSubmit={onSubmit} autoComplete="off">
      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          value={email}
          disabled={loading}
          onChange={e => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={loading}
          onChange={e => setPassword(e.target.value)}
          required
        />
      </div>
      {error && (
        <div role="alert" className="error">{error}</div>
      )}
      <button type="submit" disabled={!valid}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
