// Get references to DOM elements
const folderSelect = document.getElementById('folderSelect');
const newFolderBtn = document.getElementById('newFolderBtn');
const newFolderInput = document.getElementById('newFolderInput');
const noteInput = document.getElementById('noteInput');
const keepBtn = document.getElementById('keepBtn');
const cancelBtn = document.getElementById('cancelBtn');
const saveForm = document.getElementById('saveForm');
const successMessage = document.getElementById('successMessage');
const currentUrlSpan = document.getElementById('currentUrl');
const viewAllBtn = document.getElementById('viewAllBtn');

let currentTab = null;

// Initialize popup
async function init() {
  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab;

  // Display current URL
  currentUrlSpan.textContent = tab.url;
  currentUrlSpan.title = tab.url;

  // Load existing folders
  await loadFolders();
}

// Load folders from storage
async function loadFolders() {
  const result = await chrome.storage.local.get(['folders']);
  const folders = result.folders || [];

  // Clear existing options except "No folder"
  folderSelect.innerHTML = '<option value="">No folder</option>';

  // Add folders to dropdown
  folders.forEach(folder => {
    const option = document.createElement('option');
    option.value = folder;
    option.textContent = folder;
    folderSelect.appendChild(option);
  });
}

// Toggle new folder input
newFolderBtn.addEventListener('click', () => {
  if (newFolderInput.style.display === 'none') {
    newFolderInput.style.display = 'block';
    newFolderInput.focus();
    folderSelect.disabled = true;
  } else {
    newFolderInput.style.display = 'none';
    newFolderInput.value = '';
    folderSelect.disabled = false;
  }
});

// Handle Keep button click
keepBtn.addEventListener('click', async () => {
  await saveCurrentPage();
});

// Handle Cancel button click
cancelBtn.addEventListener('click', () => {
  window.close();
});

// Handle View All button click
viewAllBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'search.html' });
  window.close();
});

// Save current page
async function saveCurrentPage() {
  // Determine folder
  let folder = '';
  if (newFolderInput.style.display !== 'none' && newFolderInput.value.trim()) {
    folder = newFolderInput.value.trim();
    // Add new folder to storage
    await addNewFolder(folder);
  } else {
    folder = folderSelect.value;
  }

  // Get note
  const note = noteInput.value.trim();

  // Create entry
  const entry = {
    id: generateId(),
    url: currentTab.url,
    title: currentTab.title,
    folder: folder,
    note: note,
    timestamp: Date.now()
  };

  // Save to storage
  const result = await chrome.storage.local.get(['savedUrls']);
  const savedUrls = result.savedUrls || [];
  savedUrls.unshift(entry); // Add to beginning of array
  await chrome.storage.local.set({ savedUrls });

  // Close the current tab
  await chrome.tabs.remove(currentTab.id);

  // Show success message
  saveForm.style.display = 'none';
  successMessage.style.display = 'block';
});

// Add new folder to storage
async function addNewFolder(folderName) {
  const result = await chrome.storage.local.get(['folders']);
  const folders = result.folders || [];

  if (!folders.includes(folderName)) {
    folders.push(folderName);
    folders.sort(); // Keep alphabetically sorted
    await chrome.storage.local.set({ folders });
  }
}

// Generate unique ID
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Initialize on load
init();
