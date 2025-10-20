import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import Upload from './Upload';
import NotificationPanel from './NotificationPanel';
import { removeToken } from '../utils/auth';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const WS = process.env.REACT_APP_WS_URL || 'http://localhost:5000';

export default function Dashboard() {
  const [userName, setUserName] = useState('Guest User');
  const [phone, setPhone] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [suggestion, setSuggestion] = useState('—');
  const [requests, setRequests] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeModal, setActiveModal] = useState(''); // notifications | upload | requests
  const navigate = useNavigate();

  // socket setup
  useEffect(() => {
    fetchAll();
    const socket = io(WS);

    socket.on('request-updated', fetchAll);
    socket.on('receiveNotification', (n) => setNotifications((prev) => [n, ...prev]));

    return () => socket.disconnect();
  }, []);

  async function fetchAll() {
    try {
      const res = await axios.get(API + '/requests');
      setRequests(res.data);
    } catch (e) {
      console.error(e);
    }
  }

  async function create() {
    try {
      const res = await axios.post(API + '/requests', {
        userName,
        userPhone: phone,
        title,
        description,
      });
      fetchAll();
      setSuggestion(res.data.category + ' · ' + res.data.estimatedDurationMins + ' mins');
      setTitle('');
      setDescription('');
      setPhone('');
    } catch (e) {
      console.error(e);
      alert('Create failed');
    }
  }

  async function updateStatus(id, status) {
    try {
      await axios.post(API + `/requests/${id}/status`, {
        status,
        technicianName: 'Tech Alex',
      });
      fetchAll();
    } catch (e) {
      console.error(e);
    }
  }

  const openModal = (name) => {
    if (name === 'requests') fetchAll();
    setActiveModal(name);
  };

  const closeModal = () => setActiveModal('');

  return (
    <div className="wrap">
      {/* Header */}
      <div className="header">
        <div>
          <div className="title">Fix4Ever — Smart Dashboard</div>
          <div className="muted">
            Click modules below to open interactive panels (Requests, Uploads, Notifications)
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="muted">Prototype</div>
          <div style={{ fontWeight: 800, marginTop: 6 }}>v2.0</div>
          <button
            className="btn"
            style={{ marginTop: 10 }}
            onClick={() => {
              removeToken();
              navigate('/login');
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Desktop-like grid */}
      <div className="grid dashboard-grid">
        <div className="icon-card" onClick={() => openModal('notifications')}>
          <div className="icon">🔔</div>
          <span>Notifications</span>
        </div>

        <div className="icon-card" onClick={() => openModal('upload')}>
          <div className="icon">📁</div>
          <span>File Upload</span>
        </div>

        <div className="icon-card" onClick={() => openModal('requests')}>
          <div className="icon">🛠️</div>
          <span>Service Requests</span>
        </div>
      </div>

      {/* Modals */}
      {activeModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>
              ✖
            </button>

            {/* Notifications */}
            {activeModal === 'notifications' && (
              <>
                <h2>Notifications</h2>
                <NotificationPanel notifications={notifications} />
              </>
            )}

            {/* Upload */}
            {activeModal === 'upload' && (
              <>
                <h2>Upload Files</h2>
                <Upload />
              </>
            )}

            {/* Requests */}
            {activeModal === 'requests' && (
              <>
                <h2>Create a Service Request</h2>
                <div className="card create">
                  <input
                    placeholder="Your Name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                  />
                  <input
                    placeholder="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <input
                    placeholder="Issue Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                  <textarea
                    placeholder="Describe the issue"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                  <div style={{ marginTop: 8 }}>
                    <button className="btn" onClick={create}>
                      Create Request
                    </button>
                    <span style={{ marginLeft: 12 }} className="muted">
                      AI Suggestion: <span className="chip">{suggestion}</span>
                    </span>
                  </div>
                </div>

                <h3 style={{ marginTop: 20 }}>Live Requests</h3>
                <div className="muted" style={{ marginBottom: 10 }}>
                  Click a status to simulate technician updates
                </div>

                {requests.length === 0 && (
                  <div className="card">
                    <div className="muted">No requests yet — create one!</div>
                  </div>
                )}

                {requests.map((r) => (
                  <div key={r._id} className="card list-item">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 800 }}>{r.title}</div>
                        <div className="muted">{r.description}</div>
                        <div style={{ marginTop: 8 }}>
                          <span className="chip">{r.category}</span>{' '}
                          <span className="muted">ETA: {r.estimatedDurationMins || '—'} mins</span>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className="status">{r.status}</div>
                        <div className="muted">
                          {new Date(r.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      <button className="btn" onClick={() => updateStatus(r._id, 'assigned')}>
                        Assign
                      </button>
                      <button className="btn" onClick={() => updateStatus(r._id, 'on_the_way')}>
                        On the Way
                      </button>
                      <button className="btn" onClick={() => updateStatus(r._id, 'in_progress')}>
                        Start
                      </button>
                      <button className="btn" onClick={() => updateStatus(r._id, 'completed')}>
                        Complete
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
