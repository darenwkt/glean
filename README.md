# 🔍 Glean — macOS Clipboard History Manager

<p align="center">
  <img src="public/logo.svg" width="128" height="128" alt="Glean App Logo" />
</p>

<p align="center">
  <b>A Spotlight-style overlay clipboard history desktop app built for macOS.</b><br />
  Track 6+ months of copy history, search instantly with full-text indexing, auto-classify code/colors/URLs, and access everything via native global hotkeys.
</p>

---

## ✨ Features

- 🔍 **Spotlight Search Window**: Frameless overlay with macOS translucency (`vibrancy: popover`), toggled instantly with global shortcuts (`Option+Space` / `Cmd+Shift+V`).
- 📅 **6-Month History Retention**: Automatic background retention engine that tracks past 180 days of clipboard history and auto-purges old unpinned clips.
- 📌 **Pinned Clips**: Save important snippets, code blocks, color palettes, and credentials permanently.
- ⚡ **Full-Width List & Bottom Metadata Bar**: Maximizes reading space with full-width clip rows, accompanied by a sleek bottom metadata inspector bar.
- 🎨 **Smart Classification**:
  - 💻 **Code**: Syntax language detection (TypeScript, JavaScript, Python, HTML, SQL, Shell).
  - 🎨 **Colors**: HEX, RGB, and HSL parsing with live color swatches.
  - 🔗 **URLs**: 1-click browser launcher.
  - ✉️ **Emails**: Mailto detection.
  - 📦 **JSON**: Structure verification.
- ⌨️ **Interactive Hotkey Recorder**: Easily record custom global activation shortcuts directly in Settings.
- 💾 **Disk Persistence**: Automatic backup to `~/Library/Application Support/Glean/clipboard_history.json`.
- 📊 **6-Month Analytics**: Visualization modal for copy count metrics, category distribution, top applications, and database size.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js**: `v18.x` or `v20.x`
- **macOS**: macOS 11.0 (Big Sur) or newer (Apple Silicon `arm64` or Intel `x64`)

### Installation & Running Locally

```bash
# 1. Clone or navigate to directory
cd glean

# 2. Install dependencies
npm install

# 3. Start development server with live reload
npm run electron:dev
```

---

## 📦 Packaging as macOS Desktop App (`Glean.app`)

To generate an installable macOS bundle in `/Applications`:

```bash
# Build production assets and package as macOS App
npm run package:mac

# Copy packaged app to your /Applications folder
cp -R "dist-app/Glean-darwin-arm64/Glean.app" /Applications/

# Launch app
open "/Applications/Glean.app"
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Description |
| :--- | :--- |
| `Option + Space` / `Cmd + Shift + V` | Toggle **Glean** spotlight overlay window |
| `⌘1` – `⌘9` | Quick-copy top 1 to 9 clips instantly |
| `Up` / `Down` | Navigate through clip list |
| `Enter` | Copy highlighted clip & auto-minimize window |
| `⌘ + P` | Pin / unpin highlighted clip |
| `⌘ + Backspace` | Delete highlighted clip |
| `Esc` | Clear search query or hide window |

---

## 🛠️ Built With

- **Electron 28**: Native macOS window, global shortcuts, and system tray integration.
- **React 18 & TypeScript**: Component architecture and type safety.
- **Vite 5**: High-speed frontend build tooling.
- **Tailwind CSS**: Modern UI styling and dark mode aesthetic.
- **Lucide Icons**: Clean UI icon set.
- **Sharp**: Native macOS `.icns` and transparent app icon generator.

---

## 📁 Storage Location

All clip history data and custom app settings are saved locally on your Mac:

```text
/Users/<username>/Library/Application Support/Glean/clipboard_history.json
/Users/<username>/Library/Application Support/Glean/settings.json
```

---

## 📄 License

MIT License © 2026 Daren
