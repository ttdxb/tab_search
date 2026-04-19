# Tab Search

A lightweight browser extension for Chrome and Edge that lets you instantly search and switch to any open tab using a keyboard shortcut.

## Features

- **Keyboard-driven** — Open the search box from anywhere with a single shortcut
- **Fuzzy search** — Quickly filter tabs by title across all windows
- **Mouse friendly** — Click any result to jump to that tab
- **Minimal UI** — Clean, dark-themed popup that stays out of your way
- **No permissions beyond tabs** — Only requests what it needs

## Demo

Press `Ctrl + Shift + F` (or `Cmd + Shift + F` on macOS) to open the search box, type a few characters of the tab title, and press `Enter` to switch.

## Installation

### Chrome

1. Open `chrome://extensions/` in your browser
2. Enable **Developer mode** (toggle in the top-right corner)
3. Click **Load unpacked**
4. Select the folder containing this extension
5. The extension icon should appear in your toolbar

### Microsoft Edge

1. Open `edge://extensions/` in your browser
2. Enable **Developer mode** (toggle in the bottom-left corner)
3. Click **Load unpacked**
4. Select the folder containing this extension

## Usage

| Action | Shortcut |
|--------|----------|
| Open search box | `Ctrl + Shift + F` / `Cmd + Shift + F` |
| Navigate results | `↑` / `↓` |
| Switch to selected tab | `Enter` |
| Close search box | `Esc` |

You can also click the extension icon in the toolbar to open the search box.

## Changing the Shortcut

If `Ctrl + Shift + F` conflicts with another extension or system shortcut:

- **Chrome**: Go to `chrome://extensions/shortcuts`
- **Edge**: Go to `edge://extensions/shortcuts`

Find "Tab Search" and set your preferred key combination.

## File Structure

```
.
├── manifest.json      # Extension manifest (permissions, shortcuts)
├── background.js      # Service worker that listens for the hotkey
├── popup.html         # Search box markup
├── popup.css          # Dark theme styles
├── popup.js           # Search logic and tab switching
├── icon16.png         # Toolbar icon (16×16)
├── icon48.png         # Toolbar icon (48×48)
└── icon128.png        # Store / management icon (128×128)
```

## Tech Stack

- Pure HTML / CSS / JavaScript
- Chrome Extension Manifest V3
- No build step, no dependencies, no bundler required

## Development

Because this extension uses only native web APIs, you don't need Node.js, npm, or any build tools. Just edit the files and reload the extension in your browser to see changes.

## License

MIT
