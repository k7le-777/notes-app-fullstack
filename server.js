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

// ===== API ROUTES =====

/**
 * POST /api/notes
 * Create a new note
 */
app.post('/api/notes', async (req, res) => {
  try {
    // Extract title and content from request body
    const { title, content } = req.body;
    
    // Validate input
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: 'Title and content are required'
      });
    }
    
    // Validate that title and content are not just whitespace
    if (title.trim() === '' || content.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Title and content cannot be empty'
      });
    }
    
    // Read existing notes
    const notes = await readNotes();
    
    // Create new note object
    const newNote = {
      id: Date.now().toString(), // Simple unique ID (timestamp)
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString()
    };
    
    // Add to notes array
    notes.push(newNote);
    
    // Save to file
    await writeNotes(notes);
    
    // Send success response with created note
    res.status(201).json({
      success: true,
      note: newNote
    });
    
  } catch (error) {
    console.error('Error creating note:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create note'
    });
  }
});


/**
 * GET /api/notes
 * Retrieve all notes
 */
app.get('/api/notes', async (req, res) => {
  try {
    // Read all notes from storage
    const notes = await readNotes();
    
    // Send success response with notes
    res.status(200).json({
      success: true,
      notes: notes,
      count: notes.length
    });
    
  } catch (error) {
    console.error('Error retrieving notes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve notes'
    });
  }
});


/**
 * PUT /api/notes/:id
 * Update an existing note
 */
app.put('/api/notes/:id', async (req, res) => {
  try {
    // Extract ID from URL parameter
    const { id } = req.params;
    
    // Extract new data from request body
    const { title, content } = req.body;
    
    // Validate input
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        error: 'Title and content are required'
      });
    }
    
    // Validate that title and content are not just whitespace
    if (title.trim() === '' || content.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Title and content cannot be empty'
      });
    }
    
    // Read existing notes
    const notes = await readNotes();
    
    // Find the note to update
    const noteIndex = notes.findIndex(note => note.id === id);
    
    // Check if note exists
    if (noteIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    // Update the note (preserve ID and createdAt, update other fields)
    const updatedNote = {
      ...notes[noteIndex],           // Keep existing fields
      title: title.trim(),            // Update title
      content: content.trim(),        // Update content
      updatedAt: new Date().toISOString()  // Add update timestamp
    };
    
    // Replace old note with updated one
    notes[noteIndex] = updatedNote;
    
    // Save to file
    await writeNotes(notes);
    
    // Send success response with updated note
    res.status(200).json({
      success: true,
      note: updatedNote
    });
    
  } catch (error) {
    console.error('Error updating note:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update note'
    });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  try {
    // Extract ID from URL parameter
    const { id } = req.params;
    
    // Read existing notes
    const notes = await readNotes();
    
    // Find the note index
    const noteIndex = notes.findIndex(note => note.id === id);
    
    // Check if note exists
    if (noteIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Note not found'
      });
    }
    
    // Remove the note from array
    notes.splice(noteIndex, 1);
    
    // Save updated array to file
    await writeNotes(notes);
    
    // Send success response
    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting note:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete note'
    });
  }
});


// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Data file: ${DATA_FILE}`);
});
