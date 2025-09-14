import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleCustomLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/api/auth/login/', {
        username,
        password,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.non_field_errors?.[0] || 'Login failed');
      console.error('Custom login error:', err.response?.data || err.message);
    }
  };

  const getRedirectUri = () => {
    return import.meta.env.MODE === 'production'
      ? 'http://jackieng.hk/geo_pages1/login'
      : 'http://localhost:5173/geo_pages1/login';
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      try {
        const res = await axios.post('/api/auth/google/', {
          code: codeResponse.code,
          redirect_uri: getRedirectUri(),
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('refresh', res.data.refresh);
        localStorage.setItem('username', res.data.username);
        navigate('/');
      } catch (err) {
        setError(err.response?.data?.non_field_errors?.[0] || 'Google login failed');
        console.error('Google login error:', err.response?.data || err.message);
      }
    },
    onError: (error) => {
      setError(error.error_description || 'Google OAuth initialization failed');
      console.error('Google OAuth error:', error);
    },
    flow: 'auth-code',
  });

  return (
    <div className="form-container">
      <h2>Login to GEOStar System</h2>
      {error && <div className="error message">{error}</div>}
      <form onSubmit={handleCustomLogin}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
      <button
        onClick={() => googleLogin()}
        disabled={!import.meta.env.VITE_GOOGLE_CLIENT_ID}
      >
        Continue with Google
      </button>
    </div>
  );
}

export default Login;