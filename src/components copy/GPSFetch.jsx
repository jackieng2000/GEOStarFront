import axios from 'axios';
import { useState, useEffect } from 'react';

// Configuration for API endpoint
const getApiBaseUrl = () => {
  return 'https://jackieng.hk/api';
};

// Format timestamp to YYYY-MM-DD HH:MM:SS
const formatTimestamp = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

const App = () => {
  const [gpsRecords, setGpsRecords] = useState([]);
  const [error, setError] = useState('');
  const [isFetching, setIsFetching] = useState(false);

  // Get username from localStorage
  const username = localStorage.getItem('username') || 'N/A';

  // Fetch GPS records
  const fetchGPSRecords = async () => {
    const apiBaseUrl = getApiBaseUrl();
    const token = localStorage.getItem('access_token');
    if (!token) {
      setError('Please login to fetch other GPS records.');
      setIsFetching(false);
      return;
    }

    try {
      const response = await axios.get(`${apiBaseUrl}/gpslocations/latest`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          group: 'A', // Hardcoded group 'A'
        },
      });
      setGpsRecords(response.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch GPS records.');
      setIsFetching(false);
    }
  };

  // Start fetching
  const startFetching = () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      setError('Please login to fetch other GPS records.');
      return;
    }
    setIsFetching(true);
    fetchGPSRecords(); // Initial fetch
  };

  // Stop fetching
  const stopFetching = () => {
    setIsFetching(false);
  };

  // Periodic fetching
  useEffect(() => {
    let intervalId;
    if (isFetching) {
      intervalId = setInterval(fetchGPSRecords, 15000); // Fetch every 15 seconds
    }
    return () => clearInterval(intervalId); // Cleanup on unmount or stop
  }, [isFetching]);

  // Render fetch view
  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      {/* <h2>GPS Records</h2>
      <h3>User: {username}</h3> */}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button
        onClick={isFetching ? stopFetching : startFetching}
        style={{
          width: '100%',
          padding: '10px',
          backgroundColor: isFetching ? '#dc3545' : '#007bff',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          marginBottom: '20px',
        }}
      >
        {isFetching ? 'Stop Fetching Other Positions' : 'Start Fetching Other Positions'}
      </button>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ backgroundColor: '#f2f2f2' }}>
            <th style={{ border: '1px solid #ddd', padding: '8px', fontSize: '16px', '@media (max-width: 600px)': { fontSize: '12px' } }}>
              User
            </th>
            <th style={{ border: '1px solid #ddd', padding: '8px', fontSize: '16px', '@media (max-width: 600px)': { fontSize: '12px' } }}>
              Timestamp
            </th>
            <th style={{ border: '1px solid #ddd', padding: '8px', fontSize: '16px', '@media (max-width: 600px)': { fontSize: '12px' } }}>
              Latitude
            </th>
            <th style={{ border: '1px solid #ddd', padding: '8px', fontSize: '16px', '@media (max-width: 600px)': { fontSize: '12px' } }}>
              Longitude
            </th>
            <th style={{ border: '1px solid #ddd', padding: '8px', fontSize: '16px', '@media (max-width: 600px)': { fontSize: '12px' } }}>
              Altitude
            </th>
            <th style={{ border: '1px solid #ddd', padding: '8px', fontSize: '16px', '@media (max-width: 600px)': { fontSize: '12px' } }}>
              Accuracy
            </th>
          </tr>
        </thead>
        <tbody>
          {gpsRecords.length > 0 ? (
            gpsRecords.map((record) => (
              <tr key={record.id || record.timestamp}>
                <td style={{ border: '1px solid #ddd', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}>
                  {record.username || 'N/A'}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}>
                  {formatTimestamp(new Date(record.timestamp))}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}>
                  {record.latitude}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}>
                  {record.longitude}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}>
                  {record.altitude ?? 'N/A'}
                </td>
                <td style={{ border: '1px solid #ddd', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}>
                  {record.accuracy ?? 'N/A'}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan="6"
                style={{ textAlign: 'center', padding: '8px', fontSize: '14px', '@media (max-width: 600px)': { fontSize: '10px' } }}
              >
                No records available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default App;