# Clocktower Lobby Viewer - Browser Extension

A browser extension that analyzes and displays online game lobby information in an easy-to-read format.

**Disclaimer:** This is an unofficial, fan-made tool. Not affiliated with or endorsed by The Pandemonium Institute or the creators of Blood on the Clocktower. All trademarks and game content are the property of their respective owners.

## Features

- **Lobby Analysis**: Extracts and displays all active game lobbies from botc.app
- **Server Statistics**: Shows total users and public games
- **Language Filter**: Filter lobbies by language (English, Georgian, etc.)
- **Friends List**: Manage a list of friends and get visual highlights when they're playing
  - Add/remove friends from a dedicated management page
  - Lobbies with friends are highlighted with a green border
  - Friend names are highlighted in green in player lists
  - Works across browser sessions (synced to your browser account)
- **Detailed Information**: For each lobby, displays:
  - Lobby name
  - Script/Edition being played
  - Storyteller(s)
  - Player count and spectators
  - Current game phase (In between games, First Night, Day 2, etc.)
  - Complete player list with status (alive/dead/no vote)
  - Spectator list

## Installation

1. Download or clone this repository to your local machine
2. Open Microsoft Edge
3. Navigate to `edge://extensions/`
4. Enable "Developer mode" (toggle in the left sidebar)
5. Click "Load unpacked"
6. Select the extension folder

## Usage

### Viewing Lobbies

1. Navigate to [Blood on the Clocktower Online](https://botc.app) and go to the lobby page
2. Click the extension icon in your browser toolbar
3. The extension will automatically analyze the page and display:
   - Server statistics (total users and games)
   - All active lobbies with detailed information
   - Player lists for each lobby
4. Use the language filter dropdown to show only lobbies in a specific language
5. Click "Refresh" to update the information

### Managing Friends

1. Click the 👥 button in the top-right corner of the popup
2. Enter friend usernames (case-sensitive) and click "Add"
3. Friends will be saved across browser sessions
4. Return to the lobby analyzer to see:
   - Lobbies with friends highlighted with a green border
   - Friend names shown in green in player lists

## Requirements

- Microsoft Edge (Chromium-based)
- Active internet connection to access botc.app

## How It Works

The extension:
1. Checks if you're on the botc.app website
2. Verifies you're on the lobby page
3. Extracts lobby data from the page DOM
4. Displays the information in a clean, formatted popup

## Player Status Indicators

- **Regular players**: Light blue background
- **Dead players**: Pink/red background with strikethrough
- **Players without vote**: Italicized and faded

## Permissions

The extension requires:
- `activeTab`: To read content from the current tab
- `scripting`: To execute content scripts for data extraction
- `storage`: To save your friends list across browser sessions
- Host permission for `https://botc.app/*`: To work on the BOTC website

## Privacy

This extension:
- Only works on botc.app
- Does not collect or transmit any data
- Does not store any information
- Only reads publicly visible lobby information

## Development

### Project Structure

```
extension/
├── manifest.json       # Extension configuration
├── popup.html         # Popup interface
├── popup.js           # Popup logic and data extraction
├── popup.css          # Popup styling
├── content.js         # Content script (minimal)
├── images/            # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md          # This file
```

### Key Files

- **popup.js**: Contains the main logic for extracting lobby data from the BOTC page
- **popup.html**: The popup interface that displays the lobby information
- **popup.css**: Styling for the popup with a clean, modern design

## Troubleshooting

**Extension shows an error:**
- Make sure you're on botc.app
- Ensure you're on the lobby page (not in a game)
- Try refreshing the page and clicking the extension icon again

**No lobbies showing:**
- Verify there are active public games on the server
- Check if the page has fully loaded
- Click the "Refresh" button in the extension popup

**Extension not loading:**
- Ensure Developer mode is enabled in Edge
- Check that all files are present in the extension folder
- Try removing and re-adding the extension

## Version

Current version: 1.0.0

## Legal

This is an unofficial, fan-made tool. Not affiliated with or endorsed by The Pandemonium Institute or the creators of Blood on the Clocktower.

"Blood on the Clocktower" is a trademark of Steven Medway and The Pandemonium Institute. This extension is provided as-is for personal use only. All game content, trademarks, and copyrights are the property of their respective owners.

This tool only reads publicly visible information from the botc.app website and does not modify, interfere with, or reverse engineer any game mechanics or proprietary systems.

## Changelog

### v1.0.0
- Initial release
- Lobby listing and analysis
- Player and spectator tracking
- Game phase detection
- Dead player status tracking
