import React from 'react';
import PasswordResetConfirm from '../components/PasswordResetConfirm';

function PasswordResetConfirmPage() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('token') || '';

  return (
    <div style={{ padding: '1rem', maxWidth: 480, margin: '0 auto' }}>
      {token ? (
        <PasswordResetConfirm token={token} />
      ) : (
        <div>
          <h2>Set New Password</h2>
          <div className="error">Invalid or missing token.</div>
        </div>
      )}
    </div>
  );
}

export default PasswordResetConfirmPage;
