import { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './styles/App.css';

const API_URL = 'http://localhost:3001';

function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('stockAuth');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (auth) {
      localStorage.setItem('stockAuth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('stockAuth');
    }
  }, [auth]);

  const handleLogin = async (email) => {
    const res = await fetch(`${API_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }
    const data = await res.json();
    setAuth(data);
  };

  const handleLogout = () => setAuth(null);

  if (!auth) {
    return <Login onLogin={handleLogin} />;
  }

  return <Dashboard auth={auth} onLogout={handleLogout} />;
}

export default App;
