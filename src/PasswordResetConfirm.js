import React, { useState } from 'react';
import './PasswordReset.css';

export function PasswordResetConfirm({ token, onReset }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const resp = await fetch('/api/password-reset/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password })
      });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        setError(data.error || 'Reset failed. Please try again.');
      } else {
        setSuccessMsg('Your password has been reset.');
        onReset && onReset();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="password-reset-form">
      <h2>Set New Password</h2>
      <label htmlFor="new-password">New Password</label>
      <input
        id="new-password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        disabled={submitting}
        required
      />
      <label htmlFor="confirm-password">Confirm Password</label>
      <input
        id="confirm-password"
        type="password"
        autoComplete="new-password"
        value={confirm}
        onChange={e => setConfirm(e.target.value)}
        disabled={submitting}
        required
      />
      <button
        type="submit"
        disabled={submitting || !password || !confirm}
        aria-busy={submitting}
      >{submitting ? 'Resetting...' : 'Reset Password'}</button>
      {successMsg && <div className="password-reset-success" role="status">{successMsg}</div>}
      {error && <div className="password-reset-error" role="alert">{error}</div>}
    </form>
  );
}
