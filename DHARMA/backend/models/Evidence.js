const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  case_id: { type: String, required: true },
  evidence_hash: { type: String, required: true },
  encrypted_data: { type: Object }
}, {
  timestamps: { createdAt: 'timestamp', updatedAt: false }
});

module.exports = mongoose.model('Evidence', evidenceSchema);
