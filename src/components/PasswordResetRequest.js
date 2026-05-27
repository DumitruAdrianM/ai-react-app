import React, { useState } from 'react';
import './PasswordResetRequest.css';

function PasswordResetRequest() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [disabled, setDisabled] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setConfirmation('');
    try {
      const res = await fetch('/api/password-reset-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() })
      });
      if (res.ok) {
        setConfirmation('A password reset link has been sent if the email exists.');
        setDisabled(true);
        setSubmitting(false);
      } else {
        let msg = 'Unable to process request.';
        try {
          const data = await res.json();
          if (data && data.message) msg = data.message;
        } catch {}
        setError(msg);
        setSubmitting(false);
      }
    } catch {
      setError('Unable to process request.');
      setSubmitting(false);
    }
  };

  const onChange = e => {
    setEmail(e.target.value);
    setError('');
    setConfirmation('');
  };

  const allowSubmit = email.trim() && !submitting && !disabled;
  return (
    <form onSubmit={handleSubmit} className="password-reset-form" autoComplete="off">
      <h2>Password Reset</h2>
      <label htmlFor="prr-email">Email address</label>
      <input
        id="prr-email"
        type="email"
        autoComplete="off"
        value={email}
        disabled={submitting || disabled}
        onChange={onChange}
        aria-label="Email address"
      />
      <button
        type="submit"
        disabled={!allowSubmit}
        aria-disabled={!allowSubmit}
      >
        {submitting ? 'Sending...' : 'Send Password Reset Link'}
      </button>
      {confirmation && <div className="confirmation" role="status">{confirmation}</div>}
      {error && <div className="error" role="alert">{error}</div>}
    </form>
  );
}

export default PasswordResetRequest;
