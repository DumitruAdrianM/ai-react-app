import React, { useState } from 'react';
import './App.css';
import { PasswordResetRequest } from './PasswordResetRequest';
import { PasswordResetConfirm } from './PasswordResetConfirm';

// Routing simulation for demo: looks for ?resetToken=XXX in location.search
function usePasswordResetToken() {
  const [token, setToken] = useState(() => {
    try {
      return new URLSearchParams(window.location.search).get('resetToken') || '';
    } catch {
      return '';
    }
  });
  return [token, setToken];
}

function App() {
  const [resetRequested, setResetRequested] = useState(false);
  const [resetComplete, setResetComplete] = useState(false);
  const [token] = usePasswordResetToken();

  // For demo: show reset screens exclusively
  if (token && !resetComplete) {
    return (
      <div className="App">
        <PasswordResetConfirm token={token} onReset={() => setResetComplete(true)} />
      </div>
    );
  }
  if (!resetRequested) {
    return (
      <div className="App">
        <PasswordResetRequest onRequested={() => setResetRequested(true)} />
      </div>
    );
  }
  // Request success — show message or ask user to check email
  return (
    <div className="App">
      <h2>Check your email!</h2>
      <p>If an account exists, you will receive a password reset link soon.</p>
    </div>
  );
}

export default App;
