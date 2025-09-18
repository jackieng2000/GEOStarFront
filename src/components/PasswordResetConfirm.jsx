import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './login.css';

axios.defaults.baseURL = 'http://localhost:8000';

function PasswordResetConfirm() {
  const [newPassword1, setNewPassword1] = useState('');
  const [newPassword2, setNewPassword2] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [needEmail, setNeedEmail] = useState(false);
  const [csrfToken, setCsrfToken] = useState('');
  
  const { uid, token } = useParams();
  const navigate = useNavigate();

  // Get CSRF token and check UID
  useEffect(() => {
    const getCsrfToken = async () => {
      try {
        // Try to get CSRF token from Django endpoint
        const response = await axios.get('/accounts/api/csrf-token/');
        setCsrfToken(response.data.csrfToken);
        axios.defaults.headers.common['X-CSRFToken'] = response.data.csrfToken;
      } catch (err) {
        console.error('Failed to get CSRF token from endpoint:', err);
        // Fallback: try to extract CSRF token from cookies
        const cookieCsrfToken = getCookie('csrftoken');
        if (cookieCsrfToken) {
          setCsrfToken(cookieCsrfToken);
          axios.defaults.headers.common['X-CSRFToken'] = cookieCsrfToken;
        }
      }
    };

    getCsrfToken();

    // Check if we have a valid UID or if it's "NA"
    if (uid === 'NA') {
      setNeedEmail(true);
      setError('Please enter your email address to continue with password reset.');
    }
  }, [uid]);

  // Function to get cookie value by name
  const getCookie = (name) => {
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

  const handlePasswordResetConfirm = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (newPassword1 !== newPassword2) {
      setError("Passwords don't match");
      setIsLoading(false);
      return;
    }

    try {
      // For Django allauth, use the specific endpoint format
      // The URL should be: /accounts/password/reset/key/<uidb36>-<key>/
      let endpoint = `/accounts/password/reset/key/${uid}-${token}/`;
      let requestData = new URLSearchParams();
      requestData.append('password1', newPassword1);
      requestData.append('password2', newPassword2);

      // If we need email (UID was "NA"), include it
      if (needEmail && email) {
        requestData.append('email', email);
      }

      console.log('Calling allauth endpoint:', endpoint);
      
      // Use FormData format and include CSRF token
      const config = {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'X-CSRFToken': csrfToken || getCookie('csrftoken'),
        },
        withCredentials: true, // Include cookies in the request
      };
      
      const res = await axios.post(endpoint, requestData.toString(), config);

      console.log('Password reset successful');
      setSuccess(true);
      
      // Redirect to login after 3 seconds with success parameter
      setTimeout(() => {
        navigate('/login?password_reset_success=true');
      }, 3000);
      
    } catch (err) {
      console.error('Password reset confirmation error:', err.response?.data || err.message);
      
      if (err.response?.status === 403 && err.response?.data.includes('CSRF')) {
        setError('Security verification failed. Please refresh the page and try again.');
      } else if (err.response?.data) {
        // Handle form errors from allauth
        if (err.response.data.errors) {
          setError(err.response.data.errors.join(' '));
        } else if (err.response.data.non_field_errors) {
          setError(err.response.data.non_field_errors.join(' '));
        } else {
          setError('Failed to reset password. Please try again.');
        }
      } else {
        setError('Failed to reset password. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="form-container">
        <h2>Password Reset Successful</h2>
        <div className="success message">
          Your password has been reset successfully. Redirecting to login page...
        </div>
      </div>
    );
  }

  return (
    <div className="form-container">
      <h2>Set New Password</h2>
      <p>Please enter your new password below.</p>
      
      {error && <div className="error message">{error}</div>}
      
      <form onSubmit={handlePasswordResetConfirm}>
        {needEmail && (
          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        )}
        <input
          type="password"
          placeholder="New password"
          value={newPassword1}
          onChange={(e) => setNewPassword1(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Confirm new password"
          value={newPassword2}
          onChange={(e) => setNewPassword2(e.target.value)}
          required
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Resetting Password...' : 'Reset Password'}
        </button>
      </form>
      
      <div className="forgot-password-link">
        <a href="#" onClick={() => navigate('/login')}>
          Back to Login
        </a>
      </div>
    </div>
  );
}

export default PasswordResetConfirm;