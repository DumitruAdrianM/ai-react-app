import React, { useState } from 'react';
import './PasswordResetConfirm.css';

function getTokenFromQuery() {
  const m = window.location.search.match(/[?&]token=([^&]+)/);
  return m ? decodeURIComponent(m[1]) : '';
}

function PasswordResetConfirm() {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(false);
  const token = getTokenFromQuery();

  const disabled = submitting || confirmation;

  async function handleSubmit(e) {
    e.preventDefault();
    if (disabled) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/password-reset-confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
      });
      if (!res.ok) {
        let msg = 'Network error.';
        try {
          const j = await res.json();
          if (j && j.message) msg = j.message;
        } catch {}
        setError(msg);
        setSubmitting(false);
        return;
      }
      setConfirmation(true);
      setSubmitting(false);
    } catch (err) {
      setError('Network error.');
      setSubmitting(false);
    }
  }

  const btnDisabled = disabled || !password.trim();

  return (
    <form className="password-reset-confirm-form" onSubmit={handleSubmit}>
      <h2>Set a New Password</h2>
      {confirmation ? (
        <>
          <div className="confirmation">Your password has been reset. You may now log in.</div>
          <button
            type="submit"
            disabled
            style={{ display: 'block', width: '100%' }}
            aria-disabled="true"
          >
            Reset Password
          </button>
          <input
            id="prc-password"
            type="password"
            value={password}
            disabled
            style={{ display: 'none' }}
            readOnly
          />
        </>
      ) : (
        <>
          <label htmlFor="prc-password">New Password</label>
          <input
            id="prc-password"
            type="password"
            disabled={disabled}
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          <button
            type="submit"
            disabled={btnDisabled}
          >
            {submitting ? 'Resetting...' : 'Reset Password'}
          </button>
          {error && <div className="error" role="alert">{error}</div>}
        </>
      )}
    </form>
  );
}

export default PasswordResetConfirm;
