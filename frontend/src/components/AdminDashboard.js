import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import API from '../utils/api';
import { useNavigate } from 'react-router-dom';
import { removeToken } from '../utils/auth';

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const socket = io('http://localhost:5000');
  const navigate = useNavigate();

  // Fetch all requests
  useEffect(() => {
    API.get('/requests')
      .then((res) => setRequests(res.data))
      .catch((err) => console.error(err));

    // Real-time updates
    socket.on('requestUpdated', (data) => setRequests(data));

    return () => socket.disconnect();
  }, []);

  // Update request status
  const updateStatus = async (id, status) => {
    try {
      const { data } = await API.put(`/requests/${id}`, { status });
      // Optimistically update local state
      setRequests((prev) => prev.map(r => r._id === id ? data : r));
      socket.emit('newRequest', data); // broadcast updated requests
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    }
  };

  return (
    <div className="wrap">
      <div className="header">
        <h2>Admin Panel - Service Requests</h2>
        <button className="btn" onClick={() => { removeToken(); navigate('/login'); }}>Logout</button>
      </div>

      <div>
        {requests.map((r) => (
          <div key={r._id} className="list-item">
            <strong>{r.title}</strong>
            <p>{r.description}</p>
            <span className="chip">{r.status}</span>
            <span className="muted">{new Date(r.createdAt).toLocaleString()}</span>
            <div style={{ marginTop: '8px' }}>
              {['Pending', 'In Progress', 'Completed'].map((s) => (
                <button
                  key={s}
                  className="btn"
                  style={{ marginRight: '8px', backgroundColor: r.status === s ? '#06b6d4' : '#555' }}
                  onClick={() => updateStatus(r._id, s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
