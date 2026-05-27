import React, { useState, useEffect } from 'react';
import './PasswordResetConfirm.css';

function getTokenFromQuery() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('token') || '';
  } catch {
    return '';
  }
}

export default function PasswordResetConfirm() {
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setToken(getTokenFromQuery());
  }, []);

  // Only enable submit for non-blank, non-whitespace-only password
  const passwordIsValid = password.trim().length > 0;
  const canSubmit = !loading && passwordIsValid && token.length > 0 && !success;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/password-reset-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password })
      });
      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data && data.message ? data.message : 'Reset failed.');
        setSuccess(false);
      }
    } catch (e) {
      setError('Network error.');
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="password-reset-confirm-container">
      <form className="password-reset-confirm-form" onSubmit={handleSubmit}>
        <h2>Reset Your Password</h2>
        <label htmlFor="prc-password">New Password</label>
        <input
          id="prc-password"
          type="password"
          autoComplete="new-password"
          value={password}
          disabled={loading || success}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your new password"
        />
        {error && <div className="error" role="alert">{error}</div>}
        {success && <div className="confirmation">Your password has been reset successfully.</div>}
        <button
          type="submit"
          disabled={!canSubmit}
        >
          {loading ? 'Resetting...' : 'Reset Password'}
        </button>
      </form>
    </div>
  );
}
