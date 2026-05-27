import React from 'react';
import PasswordResetRequest from './components/PasswordResetRequest';
import PasswordResetConfirm from './components/PasswordResetConfirm';
import './components/PasswordResetRequest.css';
import './components/PasswordResetConfirm.css';

function showResetConfirm() {
  return /[?&]token=/.test(window.location.search);
}

function App() {
  return (
    <div className="app-container">
      {showResetConfirm() ? (
        <PasswordResetConfirm />
      ) : (
        <PasswordResetRequest />
      )}
    </div>
  );
}

export default App;
