import React, { useState } from 'react';
import './PasswordResetRequest.css';

export default function PasswordResetRequest() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const canSubmit = !submitting && !success && email.trim() !== '';

  async function onSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/password-reset-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (res.ok) {
        setSuccess(true);
      } else {
        let data = null;
        try {
          data = await res.json();
        } catch {}
        setError((data && data.message) || 'Unable to process request.');
      }
    } catch {
      setError('Unable to process request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="password-reset-form" onSubmit={onSubmit} aria-label="password reset request">
      <h2>Password Reset</h2>
      <label htmlFor="prr-email">Email</label>
      <input
        id="prr-email"
        type="email"
        value={email}
        disabled={submitting || success}
        autoComplete="email"
        onChange={e => setEmail(e.target.value)}
        placeholder="your@email.com"
      />
      <button
        type="submit"
        disabled={!canSubmit}
        aria-busy={submitting}
      >
        {submitting ? 'Sending...' : 'Send Password Reset Link'}
      </button>
      {success && (
        <div className="confirmation" role="status">
          A password reset link has been sent if the address is registered.
        </div>
      )}
      {error && (
        <div className="error" role="alert">{error}</div>
      )}
    </form>
  );
}
