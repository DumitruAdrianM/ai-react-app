import React, { useState } from 'react';
import './PasswordResetRequest.css';

function PasswordResetRequest() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(false);

  const disabled = submitting || confirmation;

  async function handleSubmit(e) {
    e.preventDefault();
    if (disabled) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/password-reset-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) {
        let msg = 'Unable to process request.';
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
      setError('Unable to process request.');
      setSubmitting(false);
    }
  }

  const btnDisabled = disabled || !email.trim();

  return (
    <form className="password-reset-form" onSubmit={handleSubmit}>
      <h2>Reset your password</h2>
      {confirmation ? (
        <>
          <div className="confirmation">A password reset link has been sent if the email exists in our system.</div>
          <button
            type="submit"
            disabled
            style={{ display: 'block', width: '100%' }}
            aria-disabled="true"
          >
            Send password reset link
          </button>
          <input
            id="prr-email"
            type="email"
            value={email}
            disabled
            style={{ display: 'none' }}
            readOnly
          />
        </>
      ) : (
        <>
          <label htmlFor="prr-email">Email address</label>
          <input
            autoFocus
            id="prr-email"
            type="email"
            disabled={disabled}
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          <button
            type="submit"
            disabled={btnDisabled}
            aria-busy={submitting || undefined}
          >
            {submitting ? 'Sending...' : 'Send password reset link'}
          </button>
          {error && <div className="error" role="alert">{error}</div>}
        </>
      )}
    </form>
  );
}

export default PasswordResetRequest;
