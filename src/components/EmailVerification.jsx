// EmailVerification.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function EmailVerification() {
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');
  const { key } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await axios.post(`/api/auth/verify-email/${key}/`);
        if (response.data.success) {
          setStatus('success');
          setMessage(response.data.message);
          // Redirect to login after 5 seconds
          setTimeout(() => {
            navigate('/login');
          }, 5000);
        } else {
          setStatus('error');
          setMessage(response.data.error || 'Verification failed');
        }
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data?.error || 'Verification failed. Please try again.');
      }
    };

    if (key) {
      verifyEmail();
    }
  }, [key, navigate]);

  const handleResend = async () => {
    try {
      // You might need to get the email from somewhere (localStorage, etc.)
      const email = localStorage.getItem('pending_verification_email');
      if (email) {
        await axios.post('/api/auth/resend-verification/', { email });
        setStatus('resent');
        setMessage('Verification email sent. Please check your inbox.');
      } else {
        setMessage('Unable to resend verification. Please register again.');
      }
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to resend verification email.');
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body text-center">
              {status === 'verifying' && (
                <>
                  <div className="spinner-border text-primary mb-3" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <h4>Verifying your email...</h4>
                </>
              )}
              
              {status === 'success' && (
                <div className="alert alert-success">
                  <h4>Email Verified Successfully!</h4>
                  <p>{message}</p>
                  <p>Redirecting to login page in 5 seconds...</p>
                  <Link to="/login" className="btn btn-primary">Go to Login Now</Link>
                </div>
              )}
              
              {(status === 'error' || status === 'resent') && (
                <div className="alert alert-warning">
                  <h4>{status === 'error' ? 'Verification Failed' : 'Email Sent'}</h4>
                  <p>{message}</p>
                  {status === 'error' && (
                    <button onClick={handleResend} className="btn btn-primary me-2">
                      Resend Verification Email
                    </button>
                  )}
                  <Link to="/login" className="btn btn-secondary">Go to Login</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmailVerification;