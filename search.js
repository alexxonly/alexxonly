// Get references to DOM elements
const searchInput = document.getElementById('searchInput');
const folderFilter = document.getElementById('folderFilter');
const sortBy = document.getElementById('sortBy');
const urlList = document.getElementById('urlList');
const emptyState = document.getElementById('emptyState');
const statsText = document.getElementById('statsText');
const exportBtn = document.getElementById('exportBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

let allUrls = [];

// Initialize
async function init() {
  await loadUrls();
  await loadFolderFilter();
  displayUrls();
}

// Load URLs from storage
async function loadUrls() {
  const result = await chrome.storage.local.get(['savedUrls']);
  allUrls = result.savedUrls || [];
}

// Load folder filter options
async function loadFolderFilter() {
  const result = await chrome.storage.local.get(['folders']);
  const folders = result.folders || [];

  // Clear existing options except "All Folders"
  folderFilter.innerHTML = '<option value="">All Folders</option>';

  // Add folders to dropdown
  folders.forEach(folder => {
    const option = document.createElement('option');
    option.value = folder;
    option.textContent = folder;
    folderFilter.appendChild(option);
  });
}

// Display URLs based on current filters
function displayUrls() {
  const searchTerm = searchInput.value.toLowerCase();
  const selectedFolder = folderFilter.value;
  const sortOrder = sortBy.value;

  // Filter URLs
  let filteredUrls = allUrls.filter(entry => {
    // Folder filter
    if (selectedFolder && entry.folder !== selectedFolder) {
      return false;
    }

    // Search filter
    if (searchTerm) {
      const matchesUrl = entry.url.toLowerCase().includes(searchTerm);
      const matchesTitle = entry.title.toLowerCase().includes(searchTerm);
      const matchesNote = entry.note.toLowerCase().includes(searchTerm);
      const matchesFolder = entry.folder.toLowerCase().includes(searchTerm);

      return matchesUrl || matchesTitle || matchesNote || matchesFolder;
    }

    return true;
  });

  // Sort URLs
  filteredUrls.sort((a, b) => {
    switch (sortOrder) {
      case 'newest':
        return b.timestamp - a.timestamp;
      case 'oldest':
        return a.timestamp - b.timestamp;
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });

  // Update stats
  updateStats(filteredUrls.length, allUrls.length);

  // Display URLs or empty state
  if (filteredUrls.length === 0) {
    urlList.innerHTML = '';
    if (allUrls.length === 0) {
      emptyState.style.display = 'block';
    } else {
      urlList.innerHTML = '<p class="no-results">No URLs match your search.</p>';
      emptyState.style.display = 'none';
    }
  } else {
    emptyState.style.display = 'none';
    renderUrlCards(filteredUrls);
  }
}

// Render URL cards
function renderUrlCards(urls) {
  urlList.innerHTML = urls.map(entry => `
    <div class="url-card" data-id="${entry.id}">
      <div class="url-card-header">
        <h3 class="url-title">
          <a href="${entry.url}" target="_blank">${escapeHtml(entry.title)}</a>
        </h3>
        <div class="url-actions">
          <button class="icon-btn edit-btn" data-id="${entry.id}" title="Edit">✏️</button>
          <button class="icon-btn delete-btn" data-id="${entry.id}" title="Delete">🗑️</button>
        </div>
      </div>
      <div class="url-link">
        <a href="${entry.url}" target="_blank">${escapeHtml(entry.url)}</a>
      </div>
      ${entry.folder ? `<div class="url-folder">📁 ${escapeHtml(entry.folder)}</div>` : ''}
      ${entry.note ? `<div class="url-note">${escapeHtml(entry.note)}</div>` : ''}
      <div class="url-timestamp">${formatDate(entry.timestamp)}</div>
    </div>
  `).join('');

  // Add event listeners to delete buttons
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', handleDelete);
  });

  // Add event listeners to edit buttons
  document.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', handleEdit);
  });
}

// Update stats display
function updateStats(filtered, total) {
  if (filtered === total) {
    statsText.textContent = `${total} saved URL${total !== 1 ? 's' : ''}`;
  } else {
    statsText.textContent = `${filtered} of ${total} URL${total !== 1 ? 's' : ''}`;
  }
}

// Handle delete
async function handleDelete(e) {
  const id = e.target.dataset.id;

  if (confirm('Are you sure you want to delete this URL?')) {
    allUrls = allUrls.filter(entry => entry.id !== id);
    await chrome.storage.local.set({ savedUrls: allUrls });
    displayUrls();
  }
}

// Handle edit
async function handleEdit(e) {
  const id = e.target.dataset.id;
  const entry = allUrls.find(e => e.id === id);

  if (!entry) return;

  const newNote = prompt('Edit note:', entry.note);

  if (newNote !== null) {
    entry.note = newNote.trim();
    await chrome.storage.local.set({ savedUrls: allUrls });
    displayUrls();
  }
}

// Handle export
exportBtn.addEventListener('click', () => {
  const dataStr = JSON.stringify(allUrls, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `url-saver-export-${Date.now()}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

// Handle clear all
clearAllBtn.addEventListener('click', async () => {
  if (confirm('Are you sure you want to delete ALL saved URLs? This cannot be undone.')) {
    if (confirm('Really delete everything? This is your last chance!')) {
      allUrls = [];
      await chrome.storage.local.set({ savedUrls: [] });
      displayUrls();
    }
  }
});

// Event listeners for filters
searchInput.addEventListener('input', displayUrls);
folderFilter.addEventListener('change', displayUrls);
sortBy.addEventListener('change', displayUrls);

// Utility functions
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  // Less than 1 minute
  if (diff < 60000) {
    return 'Just now';
  }

  // Less than 1 hour
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    return `${minutes} minute${minutes !== 1 ? 's' : ''} ago`;
  }

  // Less than 24 hours
  if (diff < 86400000) {
    const hours = Math.floor(diff / 3600000);
    return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  }

  // Less than 7 days
  if (diff < 604800000) {
    const days = Math.floor(diff / 86400000);
    return `${days} day${days !== 1 ? 's' : ''} ago`;
  }

  // Otherwise, show full date
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Initialize on load
init();
