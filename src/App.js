import React from 'react';
import logo from './logo.svg';
import './App.css';
import PasswordResetConfirm from './components/PasswordResetConfirm';

function useLocationPath() {
  const [loc, setLoc] = React.useState(() => ({
    pathname: window.location.pathname,
    search: window.location.search,
  }));
  React.useEffect(() => {
    const handler = () => setLoc({ pathname: window.location.pathname, search: window.location.search });
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);
  return loc;
}

function App() {
  const { pathname, search } = useLocationPath();

  if (pathname === '/reset-password') {
    const params = new URLSearchParams(search);
    const token = params.get('token') || '';
    return (
      <div className="App" style={{ padding: '2rem' }}>
        <PasswordResetConfirm token={token} />
      </div>
    );
  }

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

export default App;
