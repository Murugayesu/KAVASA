const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  case_id: { type: String, required: true },
  action: { type: String, required: true },
  performed_by: { type: String, required: true },
}, {
  timestamps: { createdAt: 'timestamp', updatedAt: false }
});

module.exports = mongoose.model('ActivityLog', activityLogSchema);
