import React, { useState } from 'react';
import './PasswordResetConfirm.css';

function getTokenFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('token') || '';
}

export default function PasswordResetConfirm() {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null); // null, true, false
  const [errorMsg, setErrorMsg] = useState('');

  const token = getTokenFromUrl();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccess(null);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/password-reset/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          password
        })
      });
      if (!resp.ok) {
        let err;
        try {
          err = await resp.json();
        } catch {
          err = {};
        }
        setSuccess(false);
        setErrorMsg(err.message || 'Password reset failed.');
      } else {
        setSuccess(true);
      }
    } catch (e) {
      setSuccess(false);
      setErrorMsg('Network error.');
    } finally {
      // Submitting state is controlled by form render: to guarantee correct loading button,
      // submitting should be set to false AFTER the component update removing the button.
      setTimeout(() => {
        setSubmitting(false);
      }, 1);
    }
  };

  return (
    <div className="prc-form-container">
      <h2>Reset Password</h2>
      {success === true ? (
        <div className="prc-success" role="status">Your password has been reset successfully. You may now log in.</div>
      ) : (
        <form className="prc-form" onSubmit={handleSubmit} aria-label="password reset confirmation form">
          <label htmlFor="new-password">New Password</label>
          <input
            id="new-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            disabled={submitting}
            placeholder="Enter new password"
          />
          <button
            type="submit"
            disabled={submitting || !password}
            aria-busy={submitting ? 'true' : undefined}
          >
            {submitting ? 'Resetting Password...' : 'Reset Password'}
          </button>
          {success === false && (
            <div className="prc-error" role="alert">{errorMsg}</div>
          )}
        </form>
      )}
    </div>
  );
}
