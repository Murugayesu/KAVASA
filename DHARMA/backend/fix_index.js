require('dotenv').config();
const mongoose = require('mongoose');

const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/dharma";

async function fixIndex() {
  await mongoose.connect(mongoURI);
  try {
    await mongoose.connection.collection('complaints').dropIndex('caseId_1');
    console.log("Index dropped successfully");
  } catch (e) {
    console.log("Error dropping index:", e.message);
  }
  process.exit(0);
}
fixIndex();
