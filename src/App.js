import React from 'react';
import LoginForm from './components/LoginForm';
import './components/LoginForm.css';

function App() {
  return (
    <div className="app-container">
      <h1>Login</h1>
      <LoginForm />
      <div style={{ marginTop: 40, opacity: 0.6, fontSize: 14, textAlign: 'center' }}>
        Edit <code>src/App.js</code> and save to reload.
        <br/>
        <a href="https://reactjs.org" target="_blank" rel="noopener noreferrer">Learn React</a>
      </div>
    </div>
  );
}

export default App;
