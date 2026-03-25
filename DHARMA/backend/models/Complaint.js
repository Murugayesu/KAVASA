const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  case_id: { type: String, required: true, unique: true },
  user_id: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['REPORTED', 'UNDER REVIEW', 'INVESTIGATING', 'ACTION TAKEN', 'CLOSED'],
    default: 'REPORTED'
  },
  assigned_officer: { type: String, default: null },
  target_url: { type: String },
  reporter_ip: { type: String }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Complaint', complaintSchema);
