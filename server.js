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
/**
 * POST /api/notes
 * Create a new note
 * Request body: { title: string, content: string }
 * Response: { success: boolean, note: object }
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
 * Response: { success: boolean, notes: array, count: number }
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
 * URL parameter: id (note ID to update)
 * Request body: { title: string, content: string }
 * Response: { success: boolean, note: object }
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


// Temporary test page - Remove before deployment
app.get('/api-test', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>API Test - Full CRUD</title>
      <style>
        body { font-family: Arial; max-width: 900px; margin: 50px auto; padding: 20px; background: #f0f0f0; }
        input, textarea { width: 100%; padding: 8px; margin: 10px 0; box-sizing: border-box; border: 2px solid #ddd; border-radius: 4px; }
        input:focus, textarea:focus { outline: none; border-color: #0D7C66; }
        button { padding: 10px 20px; background: #0D7C66; color: white; border: none; cursor: pointer; margin: 5px; border-radius: 5px; font-weight: 600; }
        button:hover { background: #00695C; transform: translateY(-1px); box-shadow: 0 2px 4px rgba(0,0,0,0.2); }
        button.edit { background: #2196F3; }
        button.edit:hover { background: #0b7dda; }
        button.delete { background: #f44336; }
        button.delete:hover { background: #da190b; }
        .section { background: white; padding: 25px; margin: 20px 0; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        .section h2 { color: #0D7C66; margin-top: 0; }
        #response { margin-top: 20px; padding: 15px; background: #fff; border: 1px solid #ddd; white-space: pre-wrap; max-height: 400px; overflow-y: auto; font-size: 12px; border-radius: 4px; font-family: monospace; }
        .note { background: #fafafa; padding: 20px; margin: 15px 0; border-left: 4px solid #0D7C66; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .note:hover { box-shadow: 0 2px 6px rgba(0,0,0,0.15); }
        .note-title { font-weight: bold; font-size: 18px; margin-bottom: 10px; color: #333; }
        .note-content { color: #555; margin-bottom: 12px; white-space: pre-wrap; line-height: 1.6; }
        .note-meta { font-size: 11px; color: #999; margin-bottom: 12px; }
        .note-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .edit-form { display: none; background: #e8f5e9; padding: 15px; margin-top: 10px; border-radius: 4px; border: 2px solid #0D7C66; }
        .stats { background: #0D7C66; color: white; padding: 15px; border-radius: 8px; text-align: center; margin-bottom: 20px; }
        .stats h3 { margin: 0; font-size: 24px; }
      </style>
    </head>
    <body>
      <h1>🧪 Full CRUD API Testing Dashboard</h1>
      
      <div class="stats">
        <h3 id="note-count">Loading...</h3>
      </div>
      
      <div class="section">
        <h2>➕ CREATE Note (POST /api/notes)</h2>
        <input type="text" id="title" placeholder="Note title">
        <textarea id="content" rows="4" placeholder="Note content"></textarea>
        <button onclick="createNote()">✅ Create Note</button>
      </div>
      
      <div class="section">
        <h2>📖 READ Notes (GET /api/notes)</h2>
        <button onclick="getNotes()">🔄 Refresh Notes</button>
        <div id="notes-display"></div>
      </div>
      
      <div class="section">
        <h3>📡 API Response:</h3>
        <div id="response">Responses will appear here...</div>
      </div>
      
      <script>
        // CREATE note
        async function createNote() {
          const title = document.getElementById('title').value;
          const content = document.getElementById('content').value;
          
          if (!title.trim() || !content.trim()) {
            alert('Please enter both title and content');
            return;
          }
          
          try {
            const response = await fetch('/api/notes', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title, content })
            });
            
            const data = await response.json();
            document.getElementById('response').textContent = '✅ POST Response:\\n' + JSON.stringify(data, null, 2);
            
            if (data.success) {
              document.getElementById('title').value = '';
              document.getElementById('content').value = '';
              getNotes();
            } else {
              alert('Error: ' + data.error);
            }
          } catch (error) {
            document.getElementById('response').textContent = '❌ Error: ' + error.message;
          }
        }
        
        // READ notes
        async function getNotes() {
          try {
            const response = await fetch('/api/notes');
            const data = await response.json();
            
            document.getElementById('response').textContent = '📖 GET Response:\\n' + JSON.stringify(data, null, 2);
            
            // Update stats
            document.getElementById('note-count').textContent = 
              data.count === 0 ? 'No notes yet' : 
              data.count === 1 ? '1 Note' : 
              data.count + ' Notes';
            
            const notesDisplay = document.getElementById('notes-display');
            if (data.success && data.notes.length > 0) {
              notesDisplay.innerHTML = '<h3 style="color: #0D7C66; margin-top: 20px;">Your Notes:</h3>';
              
              data.notes.forEach(note => {
                const noteDiv = document.createElement('div');
                noteDiv.className = 'note';
                noteDiv.id = 'note-' + note.id;
                
                // Title
                const titleDiv = document.createElement('div');
                titleDiv.className = 'note-title';
                titleDiv.textContent = note.title;
                noteDiv.appendChild(titleDiv);
                
                // Content
                const contentDiv = document.createElement('div');
                contentDiv.className = 'note-content';
                contentDiv.textContent = note.content;
                noteDiv.appendChild(contentDiv);
                
                // Metadata
                const metaDiv = document.createElement('div');
                metaDiv.className = 'note-meta';
                metaDiv.textContent = '🆔 ' + note.id + ' | 📅 Created: ' + new Date(note.createdAt).toLocaleString();
                if (note.updatedAt) {
                  metaDiv.textContent += ' | ✏️ Updated: ' + new Date(note.updatedAt).toLocaleString();
                }
                noteDiv.appendChild(metaDiv);
                
                // Actions container
                const actionsDiv = document.createElement('div');
                actionsDiv.className = 'note-actions';
                
                // Edit button
                const editBtn = document.createElement('button');
                editBtn.className = 'edit';
                editBtn.textContent = '✏️ Edit';
                editBtn.onclick = function() { showEditForm(note.id, note.title, note.content); };
                actionsDiv.appendChild(editBtn);
                
                // Delete button
                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'delete';
                deleteBtn.textContent = '🗑️ Delete';
                deleteBtn.onclick = function() { deleteNote(note.id, note.title); };
                actionsDiv.appendChild(deleteBtn);
                
                noteDiv.appendChild(actionsDiv);
                
                // Edit form
                const editForm = document.createElement('div');
                editForm.className = 'edit-form';
                editForm.id = 'edit-form-' + note.id;
                
                const editTitle = document.createElement('input');
                editTitle.type = 'text';
                editTitle.id = 'edit-title-' + note.id;
                editTitle.value = note.title;
                editForm.appendChild(editTitle);
                
                const editContent = document.createElement('textarea');
                editContent.id = 'edit-content-' + note.id;
                editContent.rows = 3;
                editContent.value = note.content;
                editForm.appendChild(editContent);
                
                const saveBtn = document.createElement('button');
                saveBtn.textContent = '💾 Save Changes';
                saveBtn.onclick = function() { updateNote(note.id); };
                editForm.appendChild(saveBtn);
                
                const cancelBtn = document.createElement('button');
                cancelBtn.textContent = '❌ Cancel';
                cancelBtn.onclick = function() { hideEditForm(note.id); };
                editForm.appendChild(cancelBtn);
                
                noteDiv.appendChild(editForm);
                notesDisplay.appendChild(noteDiv);
              });
            } else {
              notesDisplay.innerHTML = '<p style="text-align: center; color: #999; padding: 40px;">📝 No notes yet. Create your first note above!</p>';
            }
          } catch (error) {
            document.getElementById('response').textContent = '❌ Error: ' + error.message;
          }
        }
        
        // Show edit form
        function showEditForm(id) {
          document.getElementById('edit-form-' + id).style.display = 'block';
        }
        
        // Hide edit form
        function hideEditForm(id) {
          document.getElementById('edit-form-' + id).style.display = 'none';
        }
        
        // UPDATE note
        async function updateNote(id) {
          const title = document.getElementById('edit-title-' + id).value;
          const content = document.getElementById('edit-content-' + id).value;
          
          if (!title.trim() || !content.trim()) {
            alert('Title and content cannot be empty');
            return;
          }
          
          try {
            const response = await fetch('/api/notes/' + id, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ title, content })
            });
            
            const data = await response.json();
            document.getElementById('response').textContent = '✏️ PUT Response:\\n' + JSON.stringify(data, null, 2);
            
            if (data.success) {
              hideEditForm(id);
              getNotes();
            } else {
              alert('Error: ' + data.error);
            }
          } catch (error) {
            document.getElementById('response').textContent = '❌ Error: ' + error.message;
          }
        }
        
        // DELETE note
        async function deleteNote(id, title) {
          // Confirmation dialog
          if (!confirm('Are you sure you want to delete "' + title + '"?\\n\\nThis action cannot be undone.')) {
            return;
          }
          
          try {
            const response = await fetch('/api/notes/' + id, {
              method: 'DELETE'
            });
            
            const data = await response.json();
            document.getElementById('response').textContent = '🗑️ DELETE Response:\\n' + JSON.stringify(data, null, 2);
            
            if (data.success) {
              getNotes(); // Refresh the list
            } else {
              alert('Error: ' + data.error);
            }
          } catch (error) {
            document.getElementById('response').textContent = '❌ Error: ' + error.message;
          }
        }
        
        // Load notes on page load
        getNotes();
      </script>
    </body>
    </html>
  `);
});


app.get("/test", (req, res) => {
  res.send("Server is working!");
});



// ===== START SERVER =====
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Data file: ${DATA_FILE}`);
});
