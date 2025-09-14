import axios from 'axios';
import { useState } from 'react';
import logo from "/src/assets/geostar.png";

// Configuration for API endpoint
const getApiBaseUrl = () => {
  return 'https://jackieng.hk/api';
};

const Login = () => {
  const [view, setView] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const apiUrl = 'https://jackieng.hk/api/token/';

    try {
      const response = await axios.post(apiUrl, { username, password });
      const { access, refresh } = response.data;
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
      localStorage.setItem('host_ip', 'jackieng.hk');
      localStorage.setItem('username', username);
      localStorage.setItem('isLoggedIn', true);
      setIsLoading(false);
      setUsername('');
      setPassword('');
      setView('home');
    } catch (err) {
      localStorage.setItem('username', '');
      localStorage.setItem('isLoggedIn', false);
      setIsLoading(false);
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.clear();
    setView('login');
  };

  // Render login view
  const renderLogin = () => (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <img src={ logo } className="login-logo" alt=""/>
      <h2>Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="username">Username</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            style={{ width: '100%', padding: '8px', marginTop: '5px', border: '1px solid #ddd', color:'black', backgroundColor: 'white' }}
            required
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            style={{ width: '100%', padding: '8px', marginTop: '5px', border: '1px solid #ddd', color:'black', backgroundColor: 'white' }}
            required
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: isLoading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );

  // Render home view
  const renderHome = () => {
    const storedUsername = localStorage.getItem('username') || 'User';
    return (
      <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
        <h2>Hello {storedUsername}</h2>
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>
    );
  };
  // Render based on current view
  return (
    <div>
      {view === 'login' && renderLogin()}
      {view === 'home' && renderHome()}
    </div>
  );
};

export default Login;