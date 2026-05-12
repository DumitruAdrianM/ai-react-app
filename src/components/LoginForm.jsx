import React, { useState } from 'react';
import './LoginForm.css';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = e => {
    if (error) setError('');
    if (e.target.name === 'email') setEmail(e.target.value);
    if (e.target.name === 'password') setPassword(e.target.value);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      if (response.ok && data.token) {
        localStorage.setItem('jwt', data.token);
      } else {
        setError(data.message || 'Login failed');
        localStorage.removeItem('jwt');
      }
    } catch (err) {
      setError('Network error, please try again.');
      localStorage.removeItem('jwt');
    }
    setLoading(false);
  };

  return (
    <form className="login-form" onSubmit={handleSubmit} aria-label="Login form">
      <div className="login-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={handleChange}
          required
          disabled={loading}
        />
      </div>
      <div className="login-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={handleChange}
          required
          disabled={loading}
        />
      </div>
      {error && <div className="error" role="alert">{error}</div>}
      <button type="submit" disabled={loading || !email || !password}>
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}

export default LoginForm;
