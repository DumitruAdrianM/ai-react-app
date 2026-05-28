import React from 'react';
import logo from './logo.svg';
import './App.css';
import PasswordResetRequest from './components/PasswordResetRequest';

function App() {
  const [path, setPath] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const h = () => setPath(window.location.pathname);
    window.addEventListener('popstate', h);
    return () => window.removeEventListener('popstate', h);
  }, []);

  if (path === '/password-reset') {
    return (
      <div className="App">
        <PasswordResetRequest />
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
