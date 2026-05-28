import React from 'react';
import logo from './logo.svg';
import './App.css';
import PasswordResetRequest from './components/PasswordResetRequest';
import PasswordResetConfirm from './components/PasswordResetConfirm';

function App() {
  const [path, setPath] = React.useState(window.location.pathname + window.location.search);

  React.useEffect(() => {
    const onPop = () => setPath(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const pathname = React.useMemo(() => {
    const url = new URL(window.location.href);
    return url.pathname;
  }, [path]);

  const searchParams = React.useMemo(() => new URLSearchParams(window.location.search), [path]);

  if (pathname === '/forgot-password') {
    return (
      <div className="App" style={{ padding: 24 }}>
        <PasswordResetRequest />
      </div>
    );
  }

  if (pathname === '/reset-password') {
    const token = searchParams.get('token') || '';
    return (
      <div className="App" style={{ padding: 24 }}>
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
