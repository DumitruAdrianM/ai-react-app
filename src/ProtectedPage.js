// src/ProtectedPage.js
import React from 'react';

// props: onLogout()
export default function ProtectedPage({ onLogout }) {
  return (
    <div style={{maxWidth: 420, margin: '80px auto', background: '#fff', padding: 32, borderRadius: 4, textAlign: 'center'}}>
      <h2>Protected Page</h2>
      <p>You are authenticated!</p>
      <button onClick={onLogout} style={{ fontSize: 18, marginTop: 24 }}>Logout</button>
    </div>
  );
}
