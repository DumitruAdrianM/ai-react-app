// src/App.js
import React, { useState, useCallback } from 'react';
import './App.css';
import { getToken, setToken, clearToken, isAuthenticated } from './auth';
import Login from './Login';
import ProtectedPage from './ProtectedPage';
import RequireAuth from './RequireAuth';

function App() {
  // For rerender after auth change; ⬇️
  const [authKey, setAuthKey] = useState(0);

  // Simple location emulation for fake routing
  const [route, setRoute] = useState(
    window.location.pathname === '/protected' ? '/protected' :
    window.location.pathname === '/login' ? '/login' : '/'
  );

  // Route navigation, keeping address bar in sync
  const nav = useCallback((path) => {
    window.history.pushState({}, '', path);
    setRoute(path);
  }, []);

  React.useEffect(() => {
    const onPop = () => setRoute(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Auth event handlers
  function handleLogin(token) {
    setToken(token);
    setAuthKey(v => v + 1);
    nav('/protected');
  }
  function handleLogout() {
    clearToken();
    setAuthKey(v => v + 1);
    nav('/login');
  }

  // Simple switch
  if (route === '/login') {
    if (isAuthenticated()) {
      nav('/protected');
      return null;
    }
    // Use the authKey as key for complete unmount/remount
    return <Login key={authKey} onLogin={handleLogin} />;
  }
  if (route === '/protected') {
    return (
      <RequireAuth>
        <ProtectedPage onLogout={handleLogout} />
      </RequireAuth>
    );
  }
  // default homepage
  return (
    <div className="App">
      <header className="App-header">
        <img src={require('./logo.svg')} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload.
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
        <button style={{ marginTop: 40, fontSize: 20 }} onClick={() => nav('/protected')}>
          Go to Protected Page
        </button>
      </header>
    </div>
  );
}

export default App;
