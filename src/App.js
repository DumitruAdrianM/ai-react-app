import logo from './logo.svg';
import './App.css';
import PasswordResetConfirm from './PasswordResetConfirm';

function isPasswordResetConfirmRoute() {
  // This example assumes /password-reset/confirm?token=xxxxx as the url
  return window.location.pathname === '/password-reset/confirm';
}

function App() {
  if (isPasswordResetConfirmRoute()) {
    return <PasswordResetConfirm />;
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
