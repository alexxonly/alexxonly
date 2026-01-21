# URL Saver Chrome Extension

A Chrome extension that lets you save URLs with searchable notes and organize them into folders. When you click the extension icon, it prompts you to categorize the current page and add keyword-heavy notes, then closes the tab and confirms the save.

## Features

- **Quick Save**: Click the extension icon to save the current page
- **Folder Organization**: Create folders/categories to organize your saved URLs
- **Searchable Notes**: Add keyword-rich notes to each saved URL
- **Auto-Close Tab**: Automatically closes the tab after saving
- **Search Interface**: Dedicated tab to search, filter, and manage all saved URLs
- **Export Data**: Export all saved URLs as JSON
- **Smart Filters**: Filter by folder, search by URL/title/notes
- **Multiple Sort Options**: Sort by newest, oldest, or alphabetically

## Installation

### Step 1: Prepare Icons
Before loading the extension, you need to create PNG icon files. See `icons/GENERATE_ICONS.md` for instructions.

Alternatively, you can temporarily comment out the icon references in `manifest.json` for testing:

```json
{
  "action": {
    "default_popup": "popup.html"
    // Comment out default_icon temporarily
  }
  // Comment out icons section temporarily
}
```

### Step 2: Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right corner)
3. Click "Load unpacked"
4. Select the extension directory (the folder containing `manifest.json`)
5. The extension should now appear in your extensions list

### Step 3: Pin the Extension (Optional)

1. Click the puzzle piece icon in Chrome's toolbar
2. Find "URL Saver" in the list
3. Click the pin icon to keep it visible in your toolbar

## Usage

### Saving a URL

1. Navigate to any webpage you want to save
2. Click the URL Saver extension icon
3. (Optional) Select an existing folder or create a new one
4. (Optional) Add keyword-rich notes about the content
5. Click "Keep"
6. The tab will close and a success message will appear

### Viewing Saved URLs

1. Click the "View All Saved URLs" button in the success message, or
2. Open a new tab and navigate to the search page manually

### Searching and Filtering

- Use the search bar to find URLs by:
  - URL
  - Page title
  - Notes content
  - Folder name
- Use the folder dropdown to filter by specific folders
- Use the sort dropdown to change the display order

### Managing Saved URLs

- **Edit**: Click the pencil icon on any saved URL to edit its note
- **Delete**: Click the trash icon to delete a saved URL
- **Export**: Click "Export" to download all data as JSON
- **Clear All**: Click "Clear All" to delete all saved URLs (requires confirmation)

## File Structure

```
url-saver-extension/
├── manifest.json          # Extension configuration
├── popup.html            # Save URL popup interface
├── popup.js              # Popup logic and save functionality
├── search.html           # Search and browse interface
├── search.js             # Search and management logic
├── styles.css            # Styles for all pages
├── icons/                # Extension icons
│   ├── icon.svg         # Source SVG icon
│   ├── icon16.png       # 16x16 icon (needs to be generated)
│   ├── icon48.png       # 48x48 icon (needs to be generated)
│   ├── icon128.png      # 128x128 icon (needs to be generated)
│   └── GENERATE_ICONS.md
└── README.md            # This file
```

## Technical Details

### Storage
- Uses Chrome's `chrome.storage.local` API for persistent storage
- No server required - all data stays local
- Storage quota: Limited by browser's local storage limits

### Permissions
- `storage`: To save and retrieve URLs
- `tabs`: To get current tab information and close tabs
- `activeTab`: To access the current tab's URL and title

### Data Format
Each saved URL is stored as:
```json
{
  "id": "unique_id",
  "url": "https://example.com",
  "title": "Page Title",
  "folder": "Folder Name",
  "note": "User notes",
  "timestamp": 1234567890
}
```

## Browser Compatibility

- Chrome (Manifest V3)
- Edge (Chromium-based)
- Brave
- Other Chromium-based browsers

## Privacy

- No data is sent to external servers
- All data is stored locally in your browser
- No tracking or analytics
- No third-party dependencies

## Development

To modify the extension:

1. Make your changes to the source files
2. Go to `chrome://extensions/`
3. Click the refresh icon on the URL Saver extension card
4. Test your changes

## Troubleshooting

### Extension won't load
- Make sure all required files are present
- Check that icon files exist or are commented out in manifest.json
- Look for errors in `chrome://extensions/` (ensure Developer mode is enabled)

### URLs not saving
- Check the browser console for errors (F12)
- Verify storage permissions in manifest.json
- Try clearing extension storage and reloading

### Search not working
- Clear the search input and try again
- Check if any filters are applied
- Verify data exists by checking export

## License

MIT License - Feel free to modify and distribute as needed.
