import React from 'react';
import { clearToken } from '../utils/auth';

const Dashboard = () => {
  const handleLogout = () => {
    clearToken();
    if (window.location.pathname !== '/login') {
      window.history.pushState({}, '', '/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  return (
    <div className="dashboard" style={{ padding: 24 }}>
      <h1>Dashboard</h1>
      <p>Protected content: only visible with a valid JWT.</p>
      <button onClick={handleLogout}>Log out</button>
    </div>
  );
};

export default Dashboard;
