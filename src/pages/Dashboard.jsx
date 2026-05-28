import React from 'react';

function Dashboard() {
  const token = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;
  return (
    <div className="dashboard" style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Dashboard</h1>
      <p>{token ? 'You are logged in.' : 'Not authenticated'}</p>
    </div>
  );
}

export default Dashboard;
