import axios from 'axios';
import { useState, useEffect, useRef } from 'react';

// Configuration for API endpoint
const getApiBaseUrl = () => {
  return 'https://jackieng.hk/api';
};

// Format timestamp to HH:MM:SS
const formatTimestamp = (date) => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

const App = () => {
  const [isTracking, setIsTracking] = useState(false);
  const [status, setStatus] = useState('');
  const gpsIntervalRef = useRef(null);

  // Check geolocation permissions
  const checkPermissions = async () => {
    try {
      const permissionStatus = await navigator.permissions.query({ name: 'geolocation' });
      if (permissionStatus.state === 'denied') {
        setStatus('GPS error: Location access denied. Enable it in browser settings.');
        return false;
      }
      return true;
    } catch (err) {
      setStatus('GPS error: Unable to check permissions.');
      return false;
    }
  };

  // Send GPS data to backend
  const sendGPSData = async (gpsData) => {
    const apiBaseUrl = getApiBaseUrl();
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Please login for GPS Position Recording');
      }

      await axios.post(`${apiBaseUrl}/gpslocations/`, gpsData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setStatus(`Last sent ${formatTimestamp(new Date())}`);
    } catch (error) {
      setStatus(`${error.message}`);
      localStorage.setItem('gpsData', JSON.stringify(gpsData));
    }
  };

  // Attempt geolocation with fallback and login check
  const getLocationWithFallback = (callback, errorCallback) => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setStatus('Error: Please login for GPS Position Recording');
      setIsTracking(false); // Stop tracking if not logged in
      return;
    }

    // First try with high accuracy
    navigator.geolocation.getCurrentPosition(
      callback,
      () => {
        // Fallback to low accuracy if high accuracy fails
        navigator.geolocation.getCurrentPosition(
          callback,
          errorCallback,
          { enableHighAccuracy: false, timeout: 30000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 60000 }
    );
  };

  // Start GPS tracking
  const startGPSTracking = async () => {
    const hasPermission = await checkPermissions();
    if (!hasPermission) return;
    const token = localStorage.getItem('access_token');
    if (!token) {
      setStatus('Error: Please login for GPS Position Recording');
      return;
    }
    setIsTracking(true);
    setStatus('Starting GPS tracking...');
  };

  // Stop GPS tracking
  const stopGPSTracking = () => {
    setIsTracking(false);
    setStatus('GPS tracking stopped');
    if (gpsIntervalRef.current) {
      clearInterval(gpsIntervalRef.current);
      gpsIntervalRef.current = null;
    }
  };

  // Periodic GPS capture
  useEffect(() => {
    if (isTracking) {
      gpsIntervalRef.current = setInterval(() => {
        getLocationWithFallback(
          (position) => {
            const gpsData = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              altitude: position.coords.altitude || null,
              accuracy: position.coords.accuracy || null,
            };
            sendGPSData(gpsData);
          },
          (error) => {
            switch (error.code) {
              case error.PERMISSION_DENIED:
                setStatus('GPS error: Location access denied. Enable in settings.');
                break;
              case error.POSITION_UNAVAILABLE:
                setStatus('GPS error: Location unavailable. Check network or signal.');
                break;
              case error.TIMEOUT:
                setStatus('GPS error: Timeout expired. Try moving to an open area.');
                break;
              default:
                setStatus(`GPS error: ${error.message}`);
            }
            setIsTracking(false); // Stop tracking on error
          }
        );
      }, 15000); // Capture every 15 seconds

      return () => {
        if (gpsIntervalRef.current) {
          clearInterval(gpsIntervalRef.current);
        }
      };
    }
  }, [isTracking]);

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: '0 auto' }}>
      <button
        onClick={isTracking ? stopGPSTracking : startGPSTracking}
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: isTracking ? '#dc3545' : '#007bff',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
        }}
      >
        {isTracking ? 'Stop GPS Tracking' : 'Start GPS Tracking'}
      </button>
      <p style={{ marginTop: '10px', fontSize: '14px', color: status.includes('Error') ? 'red' : 'black' }}>
        {status}
      </p>
    </div>
  );
};

export default App;