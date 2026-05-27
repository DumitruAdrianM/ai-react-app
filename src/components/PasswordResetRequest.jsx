import React, { useState } from 'react';
import './PasswordResetRequest.css';

export default function PasswordResetRequest() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const valid = email.trim().length > 0;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid || submitting || done) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/password-reset-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (res.ok) {
        setDone(true);
      } else {
        let msg = 'Unable to process request.';
        try {
          const data = await res.json();
          if (data && typeof data.message === 'string') msg = data.message;
        } catch { /* ignore */ }
        setError(msg);
      }
    } catch (ex) {
      setError('Unable to process request.');
    }
    setSubmitting(false);
  }

  return (
    <form className="password-reset-form" onSubmit={handleSubmit} aria-label="Password Reset Request">
      <h2>Password Reset</h2>
      <div className="prr-field-group">
        <label htmlFor="prr-email">Email</label>
        <input
          id="prr-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          disabled={submitting || done}
          aria-disabled={submitting || done}
          required
        />
      </div>
      {error && <div className="error" role="alert">{error}</div>}
      {done ? (
        <div className="confirmation">A password reset link has been sent to your email if it exists in our system.</div>
      ) : null}
      <button
        type="submit"
        disabled={!valid || submitting || done}
        aria-disabled={!valid || submitting || done}
      >
        {submitting ? 'Sending...' : 'Send Password Reset Link'}
      </button>
    </form>
  );
}
