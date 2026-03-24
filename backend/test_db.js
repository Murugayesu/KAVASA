require("dotenv").config();
const mongoose = require("mongoose");
const Report = require("./models/Report");

async function checkDB() {
    try {
        console.log("Checking MongoDB Connection...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connection Successful.");
        
        console.log("Querying the 'reports' collection...");
        const reports = await Report.find().sort({ createdAt: -1 });
        
        console.log(`📊 Total Reports Found: ${reports.length}\n`);
        
        if (reports.length > 0) {
            console.log("🔍 Most Recent Report Record:");
            console.log(JSON.stringify(reports[0], null, 2));
        } else {
            console.log("⚠️ No reports found in the collection. Please ensure you have clicked the 'REPORT ATTACK' button in the extension!");
        }
        process.exit(0);
    } catch (e) {
        console.error("❌ Diagnostic Failed:", e);
        process.exit(1);
    }
}
checkDB();
