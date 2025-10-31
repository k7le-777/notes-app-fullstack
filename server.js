// Import Express framework
const express = require("express");
const path = require("path");

// Create an Express application instance
const app = express();

// Define the port number
const PORT = process.env.PORT || 3000;

// Middleware: Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, "public")));

// Test route - you can remove this later
app.get("/test", (req, res) => {
  res.send("Server is working! 🚀");
});

// Start the server and listen for requests
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
