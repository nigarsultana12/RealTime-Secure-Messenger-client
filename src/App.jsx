import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Chat from './pages/Chat';

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    setPage('login');
  };

  if (!user) {
    return page === 'signup' ? 
      <Signup setPage={setPage} /> : 
      <Login setPage={setPage} setUser={setUser} />;
  }

  return <Chat user={user} onLogout={handleLogout} />;
}

export default App;