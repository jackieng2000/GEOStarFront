import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';
import { v4 as uuidv4 } from 'uuid';
import './login.css';

axios.defaults.baseURL = 'http://localhost:8000';




function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isProcessingCallback, setIsProcessingCallback] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Log initial localStorage values when component mounts
  useEffect(() => {
    console.log('Login component mounted - checking localStorage:');
    console.log('Initial Token:', localStorage.getItem('token'));
    console.log('Initial Refresh Token:', localStorage.getItem('refresh'));
    console.log('Initial Username:', localStorage.getItem('username'));
    console.log('Initial GitHub OAuth State:', localStorage.getItem('github_oauth_state'));
    console.log('Initial GitHub Login Callback:', localStorage.getItem('github_login_callback'));
  }, []);

  const getRedirectUri = () => {
    const frontendUri = 'http://localhost:5173/geo_pages1/login';
    console.log('Redirect URI:', frontendUri);
    return frontendUri;
  };

  const handleCustomLogin = async (e) => {
    e.preventDefault();
    try {
      console.log('Attempting custom login...');
      const res = await axios.post('/api/auth/login/', {
        username,
        password,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Login successful, storing tokens');
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      
      // Print stored values to console
      console.log('Stored Token:', localStorage.getItem('token'));
      console.log('Stored Refresh Token:', localStorage.getItem('refresh'));
      console.log('Stored Username:', localStorage.getItem('username'));
      
      console.log('Redirecting to home with page reload');
      window.location.href = '/geo_pages1/';
      
    } catch (err) {
      console.error('Custom login error:', err.response?.data || err.message);
      setError(err.response?.data?.non_field_errors?.[0] || 'Login failed');
    }
  };

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      console.log('Using custom endpoint for password reset');
      const res = await axios.post('/api/auth/password/reset/', {
        email: email,
      }, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Password reset response:', res.data);
      
      // The response uses "message" instead of "success"
      if (res.data.message) {
        setResetSuccess(true);
      } else {
        setError('Unexpected response from server');
      }
      
    } catch (err) {
      console.error('Password reset error details:');
      console.error('Status:', err.response?.status);
      console.error('Data:', err.response?.data);
      console.error('Message:', err.message);
      
      if (err.response?.data?.error) {
        setError(err.response.data.error);
      } else if (err.response?.data?.message) {
        // Handle message from successful response that might be caught as error
        setResetSuccess(true);
      } else {
        setError('Failed to send reset email. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getCSRFToken = () => {
    const name = 'csrftoken';
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === (name + '=')) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  };

  const googleLogin = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      try {
        console.log('Google OAuth successful, exchanging code for tokens');
        const res = await axios.post('/api/auth/google/', {
          code: codeResponse.code,
          redirect_uri: 'postmessage',
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        console.log('Google login successful, storing tokens');
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('refresh', res.data.refresh);
        localStorage.setItem('username', res.data.username);
        
        // Print stored values to console
        console.log('Stored Token:', localStorage.getItem('token'));
        console.log('Stored Refresh Token:', localStorage.getItem('refresh'));
        console.log('Stored Username:', localStorage.getItem('username'));
        
        console.log('Redirecting to home with page reload');
        window.location.href = '/geo_pages1/';
        
      } catch (err) {
        console.error('Google login error:', err.response?.data || err.message);
        setError(err.response?.data?.non_field_errors?.[0] || 'Google login failed');
      }
    },
    onError: (error) => {
      console.error('Google OAuth error:', error);
      setError(error.error_description || 'Google OAuth initialization failed');
    },
    flow: 'auth-code',
  });

  const githubLogin = () => {
    const redirectUri = getRedirectUri();
    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
    const state = uuidv4();
    
    if (!clientId) {
      console.error('GitHub Client ID is not defined');
      setError('GitHub login configuration is missing');
      return;
    }

    localStorage.setItem('github_oauth_state', state);
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=user:email&state=${state}`;
    
    localStorage.setItem('github_login_callback', window.location.pathname);
    
    console.log('Redirecting to GitHub OAuth:', githubAuthUrl);
    window.location.href = githubAuthUrl;
  };

  const handleGitHubCallback = async () => {
    if (isProcessingCallback) {
      console.log('Callback already processing, skipping');
      return;
    }
    setIsProcessingCallback(true);

    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const returnedState = urlParams.get('state');
    const storedState = localStorage.getItem('github_oauth_state');
    
    console.log('GitHub callback detected:', { code, returnedState, storedState });

    // Only process if we have a code and state matches
    if (code && returnedState === storedState) {
      try {
        console.log('Processing GitHub OAuth callback...');
        
        // Clear the state immediately to prevent re-processing
        localStorage.removeItem('github_oauth_state');
        
        const res = await axios.post('/api/auth/github/', {
          code,
          redirect_uri: getRedirectUri(),
        }, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        console.log('GitHub login successful, storing tokens');
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('refresh', res.data.refresh);
        localStorage.setItem('username', res.data.username);
        
        // Print stored values to console
        console.log('Stored Token:', localStorage.getItem('token'));
        console.log('Stored Refresh Token:', localStorage.getItem('refresh'));
        console.log('Stored Username:', localStorage.getItem('username'));
        
        // Clear URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
        
        console.log('Redirecting to home');
        window.location.href = '/geo_pages1/';
        
      } catch (err) {
        console.error('GitHub login error:', err.response?.data || err.message);
        setError(err.response?.data?.non_field_errors?.[0] || 'GitHub login failed');
      } finally {
        setIsProcessingCallback(false);
      }
    } else {
      console.log('No valid GitHub callback parameters found');
      setIsProcessingCallback(false);
    }
  };

  // Make sure useEffect only runs once and checks for GitHub callback parameters
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const state = urlParams.get('state');
    
    if (code && state) {
      handleGitHubCallback();
    }
  }, []);

  // Add this useEffect to check for redirect parameters
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const resetSuccess = urlParams.get('password_reset_success');
  
  if (resetSuccess) {
    setError('Password reset successful. Please login with your new password.');
    // Clear the parameter from URL
    window.history.replaceState({}, document.title, window.location.pathname);
  }
}, []);

  const GoogleLogo = () => (
  <svg width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" style={{ marginRight: '8px' }}>
    <path d="M17.64 9.2a8.5 8.5 0 0 0-.16-1.84H9v3.48h4.84a4.1 4.1 0 0 1-1.79 2.72v2.26h2.91A8.5 8.5 0 0 0 17.64 9.2z" fill="#4285F4"/>
    <path d="M9 18a8.5 8.5 0 0 0 5.96-2.18l-2.91-2.26A5.1 5.1 0 0 1 9 14.42c-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z" fill="#34A853"/>
    <path d="M3.96 10.71a5.5 5.5 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3-2.33z" fill="#FBBC05"/>
    <path d="M9 3.58a4.9 4.9 0 0 1 3.44 1.35l2.58-2.58A8.7 8.7 0 0 0 9 0 9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z" fill="#EA4335"/>
  </svg>
);

  const GitHubLogo = () => (
  <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" style={{ marginRight: '8px' }}>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
  </svg>
);

  return (
    <div className="form-container">
      <h2>Login to GEOStarA System</h2>
      {error && <div className="error message">{error}</div>}
      
      {!showForgotPassword ? (
        <>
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
          
          <div className="forgot-password-link">
            <a href="#" onClick={(e) => {
              e.preventDefault();
              setShowForgotPassword(true);
              setResetSuccess(false);
            }}>
              Forgot your password?
            </a>
          </div>
          
          <button
            onClick={() => googleLogin()}
            disabled={!import.meta.env.VITE_GOOGLE_CLIENT_ID}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <GoogleLogo />
            Continue with Google
          </button>
          <button
            onClick={() => githubLogin()}
            disabled={!import.meta.env.VITE_GITHUB_CLIENT_ID}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <GitHubLogo />
            Continue with GitHub
          </button>
        </>
      ) : (
        <div className="forgot-password-form">
          {resetSuccess ? (
            <div className="success-message">
              <h3>Check Your Email</h3>
              <p>If that email address is registered, you will receive a password reset link.</p>
              <p>If you don't see the email, check your spam folder.</p>
              <button 
                onClick={() => {
                  setShowForgotPassword(false);
                  setResetSuccess(false);
                }}
                className="back-to-login-btn"
              >
                Back to Login
              </button>
            </div>
          ) : (
            <>
              <h3>Reset Your Password</h3>
              <p>Enter your email address and we'll send you instructions to reset your password.</p>
              <form onSubmit={handlePasswordReset}>
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <button type="submit" disabled={isLoading}>
                  {isLoading ? 'Sending...' : 'Send Reset Instructions'}
                </button>
              </form>
              <button 
                onClick={() => setShowForgotPassword(false)}
                className="back-to-login-btn"
              >
                Back to Login
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default Login;