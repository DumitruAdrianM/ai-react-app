import React, { useState, useRef } from "react";
import "./PasswordResetRequest.css";

function validateEmail(email) {
  // Simple but robust RFC5322-like regex for email validation
  // Allows e.g. foo@bar.com and blocks obviously invalid
  return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email);
}

export default function PasswordResetRequest() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null); // null | string
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  // We want client validation to be immediate, not only on submit
  function handleChange(e) {
    const next = e.target.value;
    setEmail(next);
    // Show error if user entered something invalid
    if (next.length > 0 && !validateEmail(next)) {
      setError("Please enter a valid email address.");
    } else {
      setError(null);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    // Fix: retain error if email is invalid, don't clear.
    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      // Focus input for a11y
      if (inputRef.current) inputRef.current.focus();
      return;
    }
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await fetch("/api/password-reset-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      if (res.ok) {
        setSuccess("If an account exists for that email, a password reset message has been sent.");
      } else {
        const err = await res.json().catch(() => null);
        setError(err && err.message ? err.message : "Failed to send password reset. Please try again.");
      }
    } catch (e) {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  }

  return (
    <div className="password-reset-container">
      <h2>Password Reset Request</h2>
      <form className="password-reset-form" autoComplete="off" onSubmit={handleSubmit}>
        <label htmlFor="reset-email">Email address</label>
        <input
          id="reset-email"
          ref={inputRef}
          name="email"
          type="email"
          required
          value={email}
          disabled={loading || success !== null}
          autoComplete="email"
          onChange={handleChange}
          aria-describedby={error ? "reset-email-error" : undefined}
        />
        {error && (
          <div className="error" role="alert" id="reset-email-error">{error}</div>
        )}
        {success && (
          <div className="success" role="status">{success}</div>
        )}
        <button
          type="submit"
          disabled={loading || success !== null}
          aria-busy={loading ? "true" : undefined}
        >
          {loading ? "Submitting..." : "Send Reset Link"}
        </button>
      </form>
    </div>
  );
}
