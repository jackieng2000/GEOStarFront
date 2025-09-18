import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password1: '',
    password2: '',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState(''); // Add this line
  const navigate = useNavigate();

  // Environment variables
  const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      console.warn('Google OAuth client ID not configured');
    }
    if (!GITHUB_CLIENT_ID) {
      console.warn('GitHub OAuth client ID not configured');
    }
  }, [GOOGLE_CLIENT_ID, GITHUB_CLIENT_ID]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const validateForm = () => {
    if (!formData.username.trim()) {
      setError('Username is required');
      return false;
    }
    
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    
    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    
    if (!formData.password1) {
      setError('Password is required');
      return false;
    }
    
    if (formData.password1.length < 8) {
      setError('Password must be at least 8 characters long');
      return false;
    }
    
    if (formData.password1 !== formData.password2) {
      setError('Passwords do not match');
      return false;
    }
    
    return true;
  };

  // In Signup.jsx - update the handleSubmit function
const handleSubmit = async (e) => {
  e.preventDefault();
  if (loading) return;
  
  if (!validateForm()) return;
  
  setLoading(true);
  setError(null);

  try {
    const res = await axios.post('/api/auth/register/', {
      username: formData.username,
      email: formData.email,
      password: formData.password1,
    });
    
    if (res.data.email_verification_required) {
      // Store email for potential resend
      localStorage.setItem('pending_verification_email', formData.email);
      
      // Show success message with verification info
      setSuccess(true);
      setMessage('Registration successful! Please check your email for verification instructions.');
    } else {
      // Direct login if verification not required
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('refresh', res.data.refresh);
      localStorage.setItem('username', res.data.username);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/');
      }, 4000);
    }
    
  } catch (err) {
    const errorData = err.response?.data;
    if (errorData) {
      if (errorData.username) setError(`Username: ${errorData.username[0]}`);
      else if (errorData.email) setError(`Email: ${errorData.email[0]}`);
      else if (errorData.password) setError(`Password: ${errorData.password[0]}`);
      else setError(errorData.non_field_errors?.[0] || 'Signup failed');
    } else {
      setError('Signup failed - server error');
    }
    console.error('Signup error:', err.response?.data || err.message);
  } finally {
    setLoading(false);
  }
};


  // Google Login
  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async (codeResponse) => {
      try {
        const res = await axios.post('/api/auth/google/', {
          code: codeResponse.code,
          redirect_uri: 'http://localhost:5173/geo_pages1/login',
        });
        
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('refresh', res.data.refresh);
        localStorage.setItem('username', res.data.username);
        localStorage.setItem('signup_success', 'true');
        
        console.log('Google signup successful, setting success state');
        setSuccess(true);
        setTimeout(() => {
          navigate('/geo_pages1/login');
        }, 4000);
      } catch (err) {
        setError(err.response?.data?.non_field_errors?.[0] || 'Google signup failed');
        console.error('Google signup error:', err.response?.data || err.message);
      }
    },
    onError: (errorResponse) => {
      setError('Google signup failed. Please try again.');
      console.error('Google OAuth error:', errorResponse);
    },
  });

  // GitHub OAuth Helper Functions
  const generateCodeVerifier = () => {
    const randomBytes = window.crypto.getRandomValues(new Uint8Array(32));
    return base64UrlEncode(randomBytes);
  };

  const base64UrlEncode = (buffer) => {
    return btoa(String.fromCharCode(...new Uint8Array(buffer)))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  };

  const generateCodeChallenge = async (verifier) => {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return base64UrlEncode(new Uint8Array(digest));
  };

  const handleGithubLogin = async () => {
    if (!GITHUB_CLIENT_ID) {
      setError('GitHub OAuth is not configured');
      return;
    }

    try {
      const verifier = generateCodeVerifier();
      const challenge = await generateCodeChallenge(verifier);
      localStorage.setItem('github_verifier', verifier);

      const params = new URLSearchParams({
        client_id: GITHUB_CLIENT_ID,  
        redirect_uri: 'http://localhost:5173/geo_pages1/login',
        scope: 'user:email',
        response_type: 'code',
        code_challenge: challenge,
        code_challenge_method: 'S256',
      });
      
      window.location.href = `https://github.com/login/oauth/authorize?${params.toString()}`;
    } catch (err) {
      setError('Failed to initialize GitHub login');
      console.error('GitHub login init error:', err);
    }
  };

  const exchangeCodeForToken = async (code, verifier) => {
    try {
      // Send code and verifier to backend for secure token exchange
      const backendRes = await axios.post('/api/auth/github/', {
        code,
        code_verifier: verifier,
        redirect_uri: 'http://localhost:5173/geo_pages1/login',
      });
      
      localStorage.setItem('token', backendRes.data.token);
      localStorage.setItem('refresh', backendRes.data.refresh);
      localStorage.setItem('username', backendRes.data.username);
      localStorage.setItem('signup_success', 'true');
      
      console.log('GitHub signup successful, setting success state');
      setSuccess(true);
      setTimeout(() => {
        navigate('/geo_pages1/login');
      }, 4000);
    } catch (err) {
      setError('GitHub signup failed. Please try again.');
      console.error('GitHub token exchange error:', err.response?.data || err.message);
    }
  };

  useEffect(() => {
    console.log('useEffect triggered, checking for GitHub OAuth code');
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const error = params.get('error');
    const errorDescription = params.get('error_description');
    
    if (error) {
      setError(`GitHub authentication failed: ${errorDescription || error}`);
      // Clean URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }
    
    if (code) {
      console.log('GitHub OAuth code received:', code);
      const verifier = localStorage.getItem('github_verifier');
      if (verifier) {
        exchangeCodeForToken(code, verifier);
        localStorage.removeItem('github_verifier');
        // Clean URL
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        setError('GitHub authentication session expired. Please try again.');
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

 // Also update the success message rendering
if (success) {
  console.log('Rendering success message');
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body text-center">
              <div className="alert alert-success">
                <h4>Registration Successful!</h4>
                <p>{message || 'Please check your email for verification instructions.'}</p>
                <p>You need to verify your email before you can login.</p>
                <button 
                  onClick={() => navigate('/login')} 
                  className="btn btn-primary"
                >
                  Go to Login
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h2 className="text-center mb-2">Register for GEOStar</h2>
              <p className="text-center mb-4">Create your account to access GPS tracking features</p>

              <h5 className="text-center mb-3">Sign up with Social Account</h5>
              <button 
                onClick={() => googleLogin()} 
                className="btn btn-google w-100 mb-3"
                disabled={!GOOGLE_CLIENT_ID || loading}
              >
                <i className="fab fa-google me-2"></i> Google
              </button>
              <button 
                onClick={handleGithubLogin} 
                className="btn btn-github w-100 mb-3"
                disabled={!GITHUB_CLIENT_ID || loading}
              >
                <i className="fab fa-github me-2"></i> GitHub
              </button>

              <div className="text-center my-3">
                <span className="text-muted">OR</span>
              </div>

              <h5 className="text-center mb-3">Create Account with Email</h5>
              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="fas fa-exclamation-triangle me-2"></i>
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="username" className="form-label">Username</label>
                  <input
                    type="text"
                    className="form-control"
                    id="username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    placeholder="Enter your username"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="email" className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    placeholder="Enter your email address"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="password1" className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password1"
                    name="password1"
                    value={formData.password1}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    minLength="8"
                    placeholder="Create a password (min. 8 characters)"
                  />
                  <div className="form-text">Must be at least 8 characters long</div>
                </div>
                <div className="mb-3">
                  <label htmlFor="password2" className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    id="password2"
                    name="password2"
                    value={formData.password2}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    placeholder="Confirm your password"
                  />
                </div>
                <button 
                  type="submit" 
                  className="btn btn-primary w-100 py-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                Already have an account? <Link to="/login" className="text-decoration-none">Log in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;