// Import Express framework
const express = require("express");

// Create an Express application instance
const app = express();

// Define the port number (like a phone number for your server)
const PORT = process.env.PORT || 3000;

// Test route - responds to browser requests at the root URL
app.get("/", (req, res) => {
  res.send("Notes App Server is Running! 🚀");
});

// Start the server and listen for requests
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
