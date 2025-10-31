// Import required modules
const express = require("express");
const path = require("path");
const fs = require("fs").promises; // File system module with promises

// Create Express application
const app = express();

// Define port
const PORT = process.env.PORT || 3000;

// Path to data file
const DATA_FILE = path.join(__dirname, "data.json");

// ===== MIDDLEWARE =====
// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, "public")));

// Parse JSON request bodies (needed for API endpoints)
app.use(express.json());

// ===== UTILITY FUNCTIONS =====

/**
 * Read notes from data.json file
 * @returns {Promise<Array>} Array of note objects
 */
async function readNotes() {
  try {
    const data = await fs.readFile(DATA_FILE, "utf8");
    const jsonData = JSON.parse(data);
    return jsonData.notes || [];
  } catch (error) {
    // If file doesn't exist or is corrupted, return empty array
    console.error("Error reading notes:", error.message);
    return [];
  }
}

/**
 * Write notes to data.json file
 * @param {Array} notes - Array of note objects to save
 * @returns {Promise<void>}
 */
async function writeNotes(notes) {
  try {
    const data = JSON.stringify({ notes }, null, 2);
    await fs.writeFile(DATA_FILE, data, "utf8");
  } catch (error) {
    console.error("Error writing notes:", error.message);
    throw error; // Re-throw to handle in route
  }
}

// ===== API ROUTES (Coming in next phases) =====

// Test route to verify server is running
app.get("/test", (req, res) => {
  res.send("Server is working!");
});



// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Data file: ${DATA_FILE}`);
});
