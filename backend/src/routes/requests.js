/*const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Request model
const RequestSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: { type: String, default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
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






module.exports = router;*/












const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Request model
const RequestSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: { type: String, default: 'Pending' },
  technicianName: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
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

// UPDATE request status
router.post('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, technicianName } = req.body;

    const updated = await Request.findByIdAndUpdate(
      id,
      { status, technicianName },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('Status update error:', err);
    res.status(500).json({ message: 'Failed to update status' });
  }
});

module.exports = router;

