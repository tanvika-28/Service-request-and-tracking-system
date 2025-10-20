const mongoose = require('mongoose');
const ServiceRequestSchema = new mongoose.Schema({
  userName: String,
  userPhone: String,
  title: String,
  description: String,
  category: String,
  estimatedDurationMins: Number,
  status: { type: String, default: 'requested' }, // requested, assigned, on_the_way, in_progress, completed
  technicianName: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('ServiceRequest', ServiceRequestSchema);