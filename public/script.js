// ===== GLOBAL STATE =====
let currentEditingId = null; // Track which note is being edited

// ===== UTILITY FUNCTIONS =====

/**
 * Display error message to user
 */
function showError(message) {
  alert("❌ Error: " + message);
  console.error(message);
}

/**
 * Display success message to user (optional - can be removed)
 */
function showSuccess(message) {
  console.log("✅ " + message);
}

// ===== API FUNCTIONS =====

/**
 * Fetch all notes from the API and display them
 */
async function loadNotes() {
  try {
    const response = await fetch("/api/notes");
    const data = await response.json();

    if (data.success) {
      displayNotes(data.notes);
    } else {
      showError("Failed to load notes");
    }
  } catch (error) {
    showError("Could not connect to server: " + error.message);
  }
}

/**
 * Create a new note
 */
async function createNote(event) {
  event.preventDefault(); // Prevent form submission/page refresh

  // Get form values
  const titleInput = document.getElementById("note-title");
  const contentInput = document.getElementById("note-content");
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  // Validate input
  if (!title || !content) {
    showError("Please enter both title and content");
    return;
  }

  try {
    const response = await fetch("/api/notes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, content }),
    });

    const data = await response.json();

    if (data.success) {
      // Clear form
      titleInput.value = "";
      contentInput.value = "";

      // Reload notes to show the new one
      loadNotes();

      showSuccess("Note created successfully!");
    } else {
      showError(data.error || "Failed to create note");
    }
  } catch (error) {
    showError("Could not create note: " + error.message);
  }
}

/**
 * Update an existing note
 */
async function updateNote(id) {
  const titleInput = document.getElementById("edit-title-" + id);
  const contentInput = document.getElementById("edit-content-" + id);
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  // Validate input
  if (!title || !content) {
    showError("Title and content cannot be empty");
    return;
  }

  try {
    const response = await fetch("/api/notes/" + id, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, content }),
    });

    const data = await response.json();

    if (data.success) {
      // Reload notes to show updated version
      loadNotes();

      showSuccess("Note updated successfully!");
    } else {
      showError(data.error || "Failed to update note");
    }
  } catch (error) {
    showError("Could not update note: " + error.message);
  }
}

/**
 * Delete a note
 */
async function deleteNote(id, title) {
  // Confirm deletion
  const confirmed = confirm(
    'Are you sure you want to delete "' +
      title +
      '"?\n\nThis action cannot be undone.'
  );

  if (!confirmed) {
    return; // User cancelled
  }

  try {
    const response = await fetch("/api/notes/" + id, {
      method: "DELETE",
    });

    const data = await response.json();

    if (data.success) {
      // Reload notes to remove deleted one
      loadNotes();

      showSuccess("Note deleted successfully!");
    } else {
      showError(data.error || "Failed to delete note");
    }
  } catch (error) {
    showError("Could not delete note: " + error.message);
  }
}

// ===== UI FUNCTIONS =====

/**
 * Display notes in the UI
 */
function displayNotes(notes) {
  const container = document.getElementById("notes-container");

  // Clear existing content
  container.innerHTML = "";

  // Check if there are no notes
  if (notes.length === 0) {
    container.innerHTML =
      '<p class="no-notes">No notes yet. Create your first note above! 🎉</p>';
    return;
  }

  // Create note cards
  notes.forEach((note) => {
    const noteCard = createNoteCard(note);
    container.appendChild(noteCard);
  });
}

/**
 * Create a note card element
 */
function createNoteCard(note) {
  // Create main card container
  const card = document.createElement("div");
  card.className = "note-card";
  card.id = "note-" + note.id;

  // Create title
  const title = document.createElement("h3");
  title.textContent = note.title;
  card.appendChild(title);

  // Create content
  const content = document.createElement("p");
  content.textContent = note.content;
  card.appendChild(content);

  // Create action buttons container
  const actions = document.createElement("div");
  actions.className = "note-actions";

  // Edit button
  const editBtn = document.createElement("button");
  editBtn.className = "edit-btn";
  editBtn.textContent = "Edit";
  editBtn.onclick = function () {
    toggleEditForm(note.id);
  };
  actions.appendChild(editBtn);

  // Delete button
  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.onclick = function () {
    deleteNote(note.id, note.title);
  };
  actions.appendChild(deleteBtn);

  card.appendChild(actions);

  // Create edit form (hidden by default)
  const editForm = createEditForm(note);
  card.appendChild(editForm);

  return card;
}

/**
 * Create edit form for a note
 */
function createEditForm(note) {
  const form = document.createElement("div");
  form.className = "edit-form";
  form.id = "edit-form-" + note.id;
  form.style.display = "none"; // Hidden by default

  // Title input
  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.id = "edit-title-" + note.id;
  titleInput.value = note.title;
  titleInput.placeholder = "Note title";
  form.appendChild(titleInput);

  // Content textarea
  const contentInput = document.createElement("textarea");
  contentInput.id = "edit-content-" + note.id;
  contentInput.value = note.content;
  contentInput.rows = 4;
  contentInput.placeholder = "Note content";
  form.appendChild(contentInput);

  // Button container
  const btnContainer = document.createElement("div");
  btnContainer.style.display = "flex";
  btnContainer.style.gap = "10px";
  btnContainer.style.marginTop = "10px";

  // Save button
  const saveBtn = document.createElement("button");
  saveBtn.textContent = "Save";
  saveBtn.className = "edit-btn";
  saveBtn.onclick = function () {
    updateNote(note.id);
  };
  btnContainer.appendChild(saveBtn);

  // Cancel button
  const cancelBtn = document.createElement("button");
  cancelBtn.textContent = "Cancel";
  cancelBtn.className = "delete-btn";
  cancelBtn.onclick = function () {
    toggleEditForm(note.id);
  };
  btnContainer.appendChild(cancelBtn);

  form.appendChild(btnContainer);

  return form;
}

/**
 * Toggle edit form visibility
 */
function toggleEditForm(noteId) {
  const editForm = document.getElementById("edit-form-" + noteId);

  if (editForm.style.display === "none") {
    // Close any other open edit forms
    if (currentEditingId && currentEditingId !== noteId) {
      const previousForm = document.getElementById(
        "edit-form-" + currentEditingId
      );
      if (previousForm) {
        previousForm.style.display = "none";
      }
    }

    // Open this form
    editForm.style.display = "block";
    currentEditingId = noteId;
  } else {
    // Close this form
    editForm.style.display = "none";
    currentEditingId = null;
  }
}

// ===== INITIALIZATION =====

/**
 * Initialize the application when page loads
 */
document.addEventListener("DOMContentLoaded", function () {
  // Load notes on page load
  loadNotes();

  // Attach form submit handler
  const noteForm = document.getElementById("note-form");
  noteForm.addEventListener("submit", createNote);
});
