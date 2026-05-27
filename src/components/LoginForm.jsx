import React, { useState } from 'react';

const LOGIN_API = '/api/login';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await fetch(LOGIN_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });
      if (!resp.ok) {
        let msg = 'Login failed';
        try {
          const data = await resp.json();
          if (data.message) msg = data.message;
        } catch {}
        setError(msg);
        setLoading(false);
        localStorage.removeItem('jwt');
        return;
      }
      const data = await resp.json();
      if (data.token) {
        localStorage.setItem('jwt', data.token);
        setError('');
      }
      setLoading(false);
    } catch (err) {
      setError('Network error');
      setLoading(false);
      localStorage.removeItem('jwt');
    }
  };

  return (
    <form className="login-form" onSubmit={handleSubmit} autoComplete="off" style={{ width: 330, margin: '40px auto 0', background: '#fff', borderRadius: 8, boxShadow: '0 3px 12px #0002', padding: 24 }}>
      <div style={{ marginBottom: 21 }}>
        <label htmlFor="email" style={{ fontWeight: 500, fontSize: 15 }}>Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          disabled={loading}
          onChange={e => setEmail(e.target.value)}
          required
          style={{ width: '100%', marginTop: 6, fontSize: 16 }}
        />
      </div>
      <div style={{ marginBottom: 23 }}>
        <label htmlFor="password" style={{ fontWeight: 500, fontSize: 15 }}>Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={loading}
          onChange={e => setPassword(e.target.value)}
          required
          style={{ width: '100%', marginTop: 6, fontSize: 16 }}
        />
      </div>
      {error && (
        <div role="alert" className="error" style={{ color: '#d32f2f', marginBottom: 16, fontSize: 15 }}>
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={loading}
        style={{ width: '100%', fontSize: 16, padding: '10px 0' }}
        aria-busy={loading ? 'true' : undefined}
      >
        {loading ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}

export default LoginForm;
