import React from 'react';
import Login from './pages/Login';
import './App.css';

function Home() {
  const goToLogin = (e) => {
    e.preventDefault();
    window.history.pushState({}, '', '/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };
  return (
    <div className="App" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>Welcome</h1>
        <a href="/login" onClick={goToLogin} className="App-link">Go to Login</a>
      </div>
    </div>
  );
}

function App() {
  const [path, setPath] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (path === '/login') {
    return <Login />;
  }
  return <Home />;
}

export default App;
