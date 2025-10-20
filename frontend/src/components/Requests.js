/*import React, { useState, useEffect } from 'react';
import API from '../utils/api';

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });

  useEffect(() => {
    API.get('/requests').then(res => setRequests(res.data));
  }, []);

  const addRequest = async (e) => {
    e.preventDefault();
    const { data } = await API.post('/requests', form);
    setRequests([data, ...requests]);
    setForm({ title: '', description: '' });
  };

  return (
    <div className="card">
      <h3>Create Request</h3>
      <form onSubmit={addRequest}>
        <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/>
        <input placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}/>
        <button className="btn">Add Request</button>
      </form>

      <h3>All Requests</h3>
      {requests.map(r => (
        <div key={r._id} className="list-item">
          <h4>{r.title}</h4>
          <p>{r.description}</p>
          <small>Status: {r.status}</small>
        </div>
      ))}
    </div>
  );
}*/


const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now },
});

const Request = mongoose.model('Request', RequestSchema);

// GET all requests
router.get('/', async (req, res) => {
  try {
    const requests = await Request.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// POST new request
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    const newRequest = new Request({ title, description });
    await newRequest.save();
    res.status(201).json(newRequest);
  } catch (err) {
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;

