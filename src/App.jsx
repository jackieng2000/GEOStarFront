import React, { useState, useEffect } from 'react';
import { BrowserRouter, Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Map from './components/Map';
import Login from './components/Login';
import Signup from './components/Signup';
import logo from '/src/assets/geostar.png';
import PasswordResetConfirm from './components/PasswordResetConfirm';

import './App.css';

function AppContent() {
  const [markers, setMarkers] = useState([]);
  const [gpxFiles] = useState(['hiking-trail.gpx', 'bike-route.gpx', 'city-tour.gpx']);
  const [selectedGpx, setSelectedGpx] = useState(null);
  const navigate = useNavigate();
  const userName = localStorage.getItem('username') || '';

  console.log('AppContent rendered - User logged in:', !!userName, 'Username:', userName);

  const fetchMarkers = async () => {
    return new Promise(resolve => {
      setTimeout(() => {
        const newMarkers = Array.from({ length: 5 }, (_, i) => ({
          id: `marker-${Date.now()}-${i}`,
          name: `Point ${i + 1}`,
          coordinates: [114.255 + (Math.random() * 0.02 - 0.01), 22.77 + (Math.random() * 0.02 - 0.01)],
        }));
        console.log('Fetched new markers:', newMarkers.length);
        resolve(newMarkers);
      }, 5000);
    });
  };

  useEffect(() => {
    console.log('Setting up marker update interval');
    const updateMarkers = async () => {
      console.log('Updating markers...');
      const newMarkers = await fetchMarkers();
      setMarkers(newMarkers);
    };
    updateMarkers();
    const intervalId = setInterval(updateMarkers, 10000);
    return () => {
      console.log('Clearing marker interval');
      clearInterval(intervalId);
    };
  }, []);

  // ... rest of the component remains the same

  const addMarker = (marker) => {
    setMarkers(prev => [
      ...prev,
      { ...marker, id: `marker-${Date.now()}-${Math.floor(Math.random() * 1000)}` },
    ]);
  };

  const selectGpx = (fileName) => {
    setSelectedGpx(fileName);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('username');
    navigate('/');
  };

  // If user is logged in, show the main app content with logout
  if (userName) {
    return (
      <div className="app-container">
        <Map markers={markers} selectedGpx={selectedGpx} />
        <div className="icon-container">
          <img src={logo} className="logo-container" alt="GEOStar Logo" />
        </div>
        <div className="left-container">
          <div className="button-group">
            <div className="login-prompt">
              <p>Hello {userName}</p>
            </div>
            <button
              className="control-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If user is not logged in, show map with login button and signup link
  return (
    <div className="app-container">
      <Map markers={markers} selectedGpx={selectedGpx} />
      
      {/* Logo in lower left corner */}
      <div className="icon-container">
        <img src={logo} className="logo-container" alt="GEOStar Logo" />
      </div>
      
      {/* Login button and signup link in upper left corner */}
      <div className="left-container">
        <div className="auth-buttons">
          <button
            className="login-btn"
            onClick={() => navigate('/login')}
          >
            Login
          </button>
          <p className="signup-prompt">
            Don't have an account?{' '}
            <span 
              className="signup-link" 
              onClick={() => navigate('/signup')}
            >
              Sign up here
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

function App() {
  console.log('Environment variables:', import.meta.env);
  console.log('VITE_GOOGLE_CLIENT_ID:', import.meta.env.VITE_GOOGLE_CLIENT_ID);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'your-google-client-id';

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    console.error('Google Client ID is missing. Please set VITE_GOOGLE_CLIENT_ID in .env file.');
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <BrowserRouter basename="/geo_pages1">
        <Routes>
          <Route path="/" element={<AppContent />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/password-reset-confirm/:uid/:token" element={<PasswordResetConfirm />} />
          <Route path="/password-reset-confirm/NA/:token" element={<PasswordResetConfirm />} /> <Route path="*" element={<div>404 Not Found</div>} />
        </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;