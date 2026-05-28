import React from 'react';
import logo from './logo.svg';
import './App.css';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import { hasValidToken } from './utils/auth';

function Home() {
  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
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
      </header>
    </div>
  );
}

function App() {
  const [path, setPath] = React.useState(() => window.location.pathname);

  // Attach router listener early and enforce initial guard synchronously
  React.useLayoutEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);

    // Enforce guard on initial mount without relying on a popstate event
    const current = window.location.pathname;
    const authed = hasValidToken();
    if (current === '/dashboard' && !authed) {
      window.history.replaceState({}, '', '/login');
      setPath('/login');
    } else if (current === '/login' && authed) {
      window.history.replaceState({}, '', '/dashboard');
      setPath('/dashboard');
    } else {
      // Ensure state mirrors the real location
      setPath(current);
    }

    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Re-apply guard whenever path changes (e.g., back/forward navigation)
  React.useEffect(() => {
    const authed = hasValidToken();
    if (path === '/dashboard' && !authed) {
      if (window.location.pathname !== '/login') {
        window.history.replaceState({}, '', '/login');
      }
      if (path !== '/login') setPath('/login');
    } else if (path === '/login' && authed) {
      if (window.location.pathname !== '/dashboard') {
        window.history.replaceState({}, '', '/dashboard');
      }
      if (path !== '/dashboard') setPath('/dashboard');
    }
  }, [path]);

  if (path === '/login') return <Login />;
  if (path === '/dashboard') return <Dashboard />;

  // Default home page (kept for existing tests)
  return <Home />;
}

export default App;
