const mongoose = require("mongoose");

const EvidenceSchema = new mongoose.Schema({
    data: Object,
    hash: String,
    type: String,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Evidence", EvidenceSchema);
