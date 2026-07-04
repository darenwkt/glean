import { app, BrowserWindow, globalShortcut, clipboard, ipcMain, Tray, Menu, nativeImage, screen } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Force consistent app name across dev & production
app.setName('Glean');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow = null;
let tray = null;
let lastCopiedText = '';
let currentHotkey = 'Option+Space';

function getBackupFilePath() {
  const userDataPath = app.getPath('userData');
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }
  return path.join(userDataPath, 'clipboard_history.json');
}

function getSettingsFilePath() {
  const userDataPath = app.getPath('userData');
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }
  return path.join(userDataPath, 'settings.json');
}

function normalizeElectronHotkey(str) {
  if (!str || typeof str !== 'string') return 'Option+Space';
  const parts = str.split('+').map((p) => p.trim());
  const normalizedParts = parts.map((p) => {
    const lower = p.toLowerCase();
    if (lower === 'command' || lower === 'cmd' || lower === 'meta') return 'Command';
    if (lower === 'option' || lower === 'alt') return 'Option';
    if (lower === 'control' || lower === 'ctrl') return 'Control';
    if (lower === 'shift') return 'Shift';
    if (lower === 'space') return 'Space';
    if (p.length === 1) return p.toUpperCase();
    return p;
  });
  return normalizedParts.join('+');
}

function loadSavedSettings() {
  try {
    const settingsPath = getSettingsFilePath();
    if (fs.existsSync(settingsPath)) {
      const data = fs.readFileSync(settingsPath, 'utf-8');
      const parsed = JSON.parse(data);
      if (parsed && parsed.globalHotkey) {
        currentHotkey = normalizeElectronHotkey(parsed.globalHotkey);
        return { ...parsed, globalHotkey: currentHotkey };
      }
    }
  } catch (err) {
    console.error('Failed reading settings.json:', err);
  }
  return { globalHotkey: 'Option+Space', retentionPeriodMonths: 6, soundEffects: true };
}

function saveSettingsToDisk(settings) {
  try {
    const settingsPath = getSettingsFilePath();
    const existing = loadSavedSettings();
    const merged = { ...existing, ...settings };
    fs.writeFileSync(settingsPath, JSON.stringify(merged, null, 2), 'utf-8');
    return { success: true, path: settingsPath };
  } catch (err) {
    console.error('Failed writing settings.json:', err);
    return { success: false, error: err.message };
  }
}

function ensureSettingsFileExists() {
  try {
    const filePath = getSettingsFilePath();
    if (!fs.existsSync(filePath)) {
      const initial = {
        globalHotkey: 'Option+Space',
        retentionPeriodMonths: 6,
        soundEffects: true
      };
      fs.writeFileSync(filePath, JSON.stringify(initial, null, 2), 'utf-8');
    }
    return filePath;
  } catch (e) {
    console.error('Error ensuring settings file exists:', e);
  }
}

function ensureBackupFileExists(data = null) {
  try {
    const filePath = getBackupFilePath();
    if (!fs.existsSync(filePath) || data) {
      const content = data || JSON.stringify([
        {
          id: `clip-init-${Date.now()}`,
          content: 'Welcome to Glean Clipboard History! Initialized on macOS.',
          createdAt: Date.now(),
          lastCopiedAt: Date.now(),
          copyCount: 1,
          category: 'text',
          charCount: 65,
          wordCount: 8,
          lineCount: 1,
          isPinned: true,
          sourceApp: 'macOS'
        }
      ], null, 2);
      fs.writeFileSync(filePath, content, 'utf-8');
    }
    return filePath;
  } catch (e) {
    console.error('Error ensuring backup file exists:', e);
  }
}

function positionWindowRelativeToTray() {
  if (!mainWindow) return;
  try {
    const windowBounds = mainWindow.getBounds();
    let trayBounds;
    let activeDisplay;

    if (tray) {
      trayBounds = tray.getBounds();
      activeDisplay = screen.getDisplayMatching(trayBounds);
    } else {
      activeDisplay = screen.getDisplayForPoint(screen.getCursorScreenPoint());
      const screenBounds = activeDisplay.workArea;
      trayBounds = {
        x: screenBounds.x + screenBounds.width / 2,
        y: screenBounds.y,
        width: 0,
        height: 0
      };
    }

    const screenBounds = activeDisplay.workArea;

    // Center window under the tray bounds/target position
    let x = Math.round(trayBounds.x + (trayBounds.width / 2) - (windowBounds.width / 2));
    let y = Math.round(trayBounds.y + trayBounds.height + 4);

    // Keep the window within the screen width bounds (with some margin)
    const margin = 10;
    if (x < screenBounds.x + margin) {
      x = screenBounds.x + margin;
    } else if (x + windowBounds.width > screenBounds.x + screenBounds.width - margin) {
      x = screenBounds.x + screenBounds.width - windowBounds.width - margin;
    }

    // Keep the window within the screen height bounds
    if (y + windowBounds.height > screenBounds.y + screenBounds.height - margin) {
      y = trayBounds.y - windowBounds.height - 4;
    }

    mainWindow.setPosition(x, y, false);
  } catch (err) {
    console.error('Failed to position window relative to tray:', err);
  }
}

function createSpotlightWindow() {
  const iconPath = path.join(__dirname, '../public/icon.png');

  mainWindow = new BrowserWindow({
    width: 820,
    height: 560,
    show: false,
    frame: false,
    movable: false,
    resizable: true,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    vibrancy: 'popover',
    visualEffectState: 'active',
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    }
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  const distIndexPath = path.join(__dirname, '../dist/index.html');

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
  } else if (fs.existsSync(distIndexPath)) {
    mainWindow.loadFile(distIndexPath);
  } else {
    console.error('dist/index.html not found! Run "npm run build" first.');
  }

  mainWindow.on('blur', () => {
    if (!process.env.PRESERVE_WINDOW) {
      mainWindow.hide();
    }
  });

  mainWindow.once('ready-to-show', () => {
    positionWindowRelativeToTray();
    mainWindow.show();
    mainWindow.focus();
  });
}

function createTray() {
  const iconPath = path.join(__dirname, '../public/icon.png');
  let icon;

  if (fs.existsSync(iconPath)) {
    icon = nativeImage.createFromPath(iconPath).resize({ width: 18, height: 18 });
  } else {
    const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`;
    icon = nativeImage.createFromBuffer(Buffer.from(iconSvg));
  }

  if (tray) {
    tray.destroy();
  }

  tray = new Tray(icon);
  tray.setToolTip('Glean — macOS Clipboard Manager');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: `Open Clipboard Search (${currentHotkey})`,
      click: () => toggleWindow()
    },
    { type: 'separator' },
    {
      label: 'Quit Glean',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setContextMenu(contextMenu);
  tray.on('click', () => toggleWindow());
}

function toggleWindow() {
  if (!mainWindow) return;
  if (mainWindow.isVisible()) {
    mainWindow.hide();
  } else {
    if (mainWindow.isMinimized()) mainWindow.restore();
    positionWindowRelativeToTray();
    mainWindow.show();
    mainWindow.focus();
  }
}

function startClipboardPolling() {
  setInterval(() => {
    try {
      const text = clipboard.readText();
      if (text && text.trim() && text !== lastCopiedText) {
        lastCopiedText = text;
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('clipboard-updated', text);
        }
      }
    } catch (err) {
      console.error('Error reading macOS clipboard:', err);
    }
  }, 750);
}

function registerHotkey(hotkeyStr) {
  if (!hotkeyStr) return false;
  const targetHotkey = normalizeElectronHotkey(hotkeyStr);

  const candidates = [targetHotkey];
  if (targetHotkey.includes('Option')) {
    candidates.push(targetHotkey.replace('Option', 'Alt'));
  } else if (targetHotkey.includes('Alt')) {
    candidates.push(targetHotkey.replace('Alt', 'Option'));
  }

  // Backup fallback shortcuts if system reserves primary
  if (!candidates.includes('Command+Shift+V')) {
    candidates.push('Command+Shift+V');
  }

  globalShortcut.unregisterAll();

  for (const cand of candidates) {
    try {
      const success = globalShortcut.register(cand, () => toggleWindow());
      if (success) {
        currentHotkey = cand;
        console.log(`[Hotkey] Successfully registered: ${cand}`);
        return true;
      }
    } catch (e) {
      console.error(`[Hotkey] Error testing ${cand}:`, e);
    }
  }

  console.warn(`[Hotkey] Could not register hotkey candidates: ${candidates.join(', ')}`);
  return false;
}

app.whenReady().then(() => {
  if (process.platform === 'darwin' && app.dock) {
    app.dock.hide();
  }

  if (app.isPackaged) {
    app.setLoginItemSettings({
      openAtLogin: true,
      openAsHidden: true
    });
  }

  ensureSettingsFileExists();
  const savedSettings = loadSavedSettings();
  if (savedSettings && savedSettings.globalHotkey) {
    currentHotkey = normalizeElectronHotkey(savedSettings.globalHotkey);
  }

  ensureBackupFileExists();
  createTray();
  createSpotlightWindow();
  startClipboardPolling();

  registerHotkey(currentHotkey);

  ipcMain.handle('update-global-hotkey', (_event, hotkey) => {
    const ok = registerHotkey(hotkey);
    if (ok) {
      saveSettingsToDisk({ globalHotkey: currentHotkey });
      createTray();
    }
    return { success: ok, hotkey: currentHotkey };
  });

  ipcMain.handle('save-settings-disk', (_event, settings) => {
    if (settings && settings.globalHotkey) {
      const ok = registerHotkey(settings.globalHotkey);
      if (!ok) {
        settings.globalHotkey = currentHotkey;
      }
    }
    return saveSettingsToDisk(settings);
  });

  ipcMain.handle('load-settings-disk', () => {
    return loadSavedSettings();
  });

  ipcMain.handle('copy-to-clipboard', (_event, text) => {
    clipboard.writeText(text);
    lastCopiedText = text;
    return true;
  });

  ipcMain.handle('get-pasteboard', () => {
    return clipboard.readText();
  });

  ipcMain.handle('get-storage-path', () => {
    return getBackupFilePath();
  });

  ipcMain.handle('save-disk-backup', (_event, jsonString) => {
    try {
      const filePath = ensureBackupFileExists(jsonString);
      return { success: true, path: filePath };
    } catch (err) {
      console.error('Failed to write disk backup:', err);
      return { success: false, error: err.message };
    }
  });

  ipcMain.handle('load-disk-backup', () => {
    try {
      const filePath = getBackupFilePath();
      if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf-8');
      }
      return null;
    } catch (err) {
      console.error('Failed to read disk backup:', err);
      return null;
    }
  });

  ipcMain.on('hide-window', () => {
    if (mainWindow) mainWindow.hide();
  });
});

app.on('activate', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  } else {
    createSpotlightWindow();
  }
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', (e) => {
  if (process.platform === 'darwin' && !app.isQuitting) {
    e.preventDefault();
  } else {
    app.quit();
  }
});
