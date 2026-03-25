require('dotenv').config();
const mongoose = require('mongoose');
const Complaint = require('./models/Complaint');

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/dharma";

async function test() {
  try {
    await mongoose.connect(mongoURI);
    console.log("Connected");
    
    const newComplaint = new Complaint({
      case_id: "TEST1234",
      user_id: "U001",
      target_url: "test.com",
      reporter_ip: "127.0.0.1",
      assigned_officer: "OFF123"
    });
    
    await newComplaint.save();
    console.log("Saved successfully");
    process.exit(0);
  } catch (err) {
    console.error("ERROR OCCURRED:", err.message);
    process.exit(1);
  }
}

test();
