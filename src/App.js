import React from 'react';
import logo from './logo.svg';
import './App.css';
import PasswordResetConfirmPage from './pages/PasswordResetConfirmPage';
import PasswordResetRequest from './components/PasswordResetRequest';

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
  const [path, setPath] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const handler = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);

  if (path === '/reset-password/confirm') {
    return <PasswordResetConfirmPage />;
  }

  if (path === '/reset-password/request') {
    return <PasswordResetRequest />;
  }

  return <Home />;
}

export default App;
