import React, { useState } from 'react';
import './PasswordReset.css';

export function PasswordResetRequest({ onRequested }) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccessMsg('');
    try {
      const resp = await fetch('/api/password-reset/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        setError(data.error || 'Send failed. Please try again.');
      } else {
        setSuccessMsg('Password reset email sent if user exists.');
        // Optionally, callback to parent to navigate app
        onRequested && onRequested(email);
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="password-reset-form">
      <h2>Forgot Password?</h2>
      <label htmlFor="reset-email">Email</label>
      <input
        id="reset-email"
        type="email"
        autoComplete="username"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
        disabled={submitting}
      />
      <button
        type="submit"
        disabled={submitting || !email}
        aria-busy={submitting}
      >{submitting ? 'Sending...' : 'Send Reset Email'}</button>
      {successMsg && <div className="password-reset-success" role="status">{successMsg}</div>}
      {error && <div className="password-reset-error" role="alert">{error}</div>}
    </form>
  );
}
