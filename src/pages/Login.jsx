import React from 'react';
import LoginForm from '../components/LoginForm';
import '../styles/loginForm.css';

const Login = () => (
  <div className="login-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f9fafb' }}>
    <LoginForm />
  </div>
);

export default Login;
