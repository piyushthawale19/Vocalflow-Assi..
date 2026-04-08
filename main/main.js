const { app, BrowserWindow, ipcMain, Tray, Menu, session } = require('electron');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const HotkeyService = require('../services/hotkey');
const DeepgramService = require('../services/deepgramService');
const GroqService = require('../services/groqService');
const InjectorService = require('../services/injector');

let mainWindow = null;
let tray = null;
let isGroqEnabled = true;
let isLocked = false;

/**
 * Main application entry point.
 * Follows a modular service-based architecture for system-level utilities.
 */

const lock = app.requestSingleInstanceLock();
if (!lock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.disableHardwareAcceleration();

  app.whenReady().then(startup);
}

async function startup() {
  setupPermissions();
  createWindow();
  initializeServices();
  registerIpcHandlers();
}

function setupPermissions() {
  session.defaultSession.setPermissionCheckHandler((_, permission) => permission === 'media');
  session.defaultSession.setPermissionRequestHandler((_, permission, callback) => callback(permission === 'media'));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 380,
    height: 580,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    autoHideMenuBar: true,
    resizable: false,
    frame: true,
    backgroundColor: '#09090b',
    show: false
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.removeMenu();

  const isDev = process.argv.includes('--dev');
  const distPath = path.join(__dirname, '../dist/index.html');
  
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else if (fs.existsSync(distPath)) {
    mainWindow.loadFile(distPath);
  } else {
    mainWindow.loadURL('http://localhost:5173');
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    updateUiStatus();
  });

  mainWindow.on('close', (e) => {
    if (!app.isQuiting) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  createTray();
}

function createTray() {
  const icon = path.join(__dirname, '../assets/icon.png');
  try {
    tray = new Tray(fs.existsSync(icon) ? icon : path.join(__dirname, 'icon.png'));
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Open VocalFlow', click: () => mainWindow.show() },
      { type: 'separator' },
      { label: 'Mode: AI Polish', type: 'checkbox', checked: isGroqEnabled, click: (it) => isGroqEnabled = it.checked },
      { type: 'separator' },
      { label: 'Exit', click: () => { app.isQuiting = true; app.quit(); } }
    ]);
    tray.setToolTip('VocalFlow');
    tray.setContextMenu(contextMenu);
  } catch (e) {
    console.error('[Main] Tray creation failed');
  }
}

function initializeServices() {
  DeepgramService.init(config.deepgramApiKey);
  GroqService.init(config.groqApiKey);
  HotkeyService.init(config.hotkey.name);

  HotkeyService.onHold(() => {
    if (isLocked || !mainWindow) return;
    mainWindow.webContents.send('recording-state', true);
  });

  HotkeyService.onRelease(() => {
    if (isLocked || !mainWindow) return;
    mainWindow.webContents.send('recording-state', false);
  });
}

function registerIpcHandlers() {
  ipcMain.on('request-balances', updateUiStatus);
  ipcMain.on('process-audio', async (_, buffer) => {
    if (buffer) await handleVoiceAction(Buffer.from(buffer));
  });
  ipcMain.on('toggle-groq', (_, val) => isGroqEnabled = val);
  ipcMain.on('close-app', () => mainWindow.hide());
  ipcMain.on('log-message', (_, msg) => console.log(`[Renderer] ${msg}`));
}

async function handleVoiceAction(audioBuffer) {
  if (isLocked) return;
  isLocked = true;

  try {
    broadcastStatus('deepgram', 'Processing...');
    const rawText = await DeepgramService.transcribe(audioBuffer);
    
    if (!rawText) {
      broadcastStatus('deepgram', 'Empty Result');
      return;
    }

    broadcastStatus('deepgram', 'Success');
    let outputText = rawText;

    if (isGroqEnabled) {
      broadcastStatus('groq', 'Refining...');
      outputText = await GroqService.processText(rawText);
      broadcastStatus('groq', 'Applied');
    }

    await InjectorService.injectText(outputText);

    mainWindow?.webContents.send('transcription-result', {
      original: rawText,
      refined: outputText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

  } catch (err) {
    console.error('[Main] Transaction Failed:', err.message);
    broadcastStatus('deepgram', 'Error');
  } finally {
    isLocked = false;
    setTimeout(updateUiStatus, 2000);
  }
}

async function updateUiStatus() {
  broadcastStatus('deepgram', await DeepgramService.getStatus());
  broadcastStatus('groq', await GroqService.getStatus());
}

function broadcastStatus(type, value) {
  mainWindow?.webContents.send('balance-update', { type, value });
}

app.on('will-quit', () => HotkeyService.destroy());
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
