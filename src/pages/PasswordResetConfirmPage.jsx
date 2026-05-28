import React from 'react';
import PasswordResetConfirm from '../components/PasswordResetConfirm';

const PasswordResetConfirmPage = () => {
  const search = typeof window !== 'undefined' ? window.location.search : '';
  const params = new URLSearchParams(search);
  const token = params.get('token') || '';

  if (!token) {
    return (
      <div className="password-reset-confirm-page">
        <h2>Set New Password</h2>
        <div className="error">Invalid or missing reset token.</div>
      </div>
    );
  }

  return <PasswordResetConfirm token={token} />;
};

export default PasswordResetConfirmPage;
