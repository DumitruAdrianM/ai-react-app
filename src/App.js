import React from 'react';
import logo from './logo.svg';
import './App.css';
import PasswordResetRequest from './components/PasswordResetRequest';

function App() {
  const [path] = React.useState(window.location.pathname);

  if (path === '/password-reset/request') {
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
