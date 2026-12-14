'use strict';

const path = require('node:path');
const {
  app,
  BrowserWindow,
  Menu,
  desktopCapturer,
  ipcMain,
  session,
  shell,
  systemPreferences,
} = require('electron');

// Improve smooth canvas rendering & low-latency audio playback
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const APP_ROOT = path.resolve(__dirname, '..');
const ICON_PATH = path.join(APP_ROOT, 'build', 'icon.png');

let mainWindow = null;

function configureMediaPermissions() {
  const ses = session.defaultSession;

  const allowedPermissions = new Set([
    'media',
    'audioCapture',
    'display-capture',
    'clipboard-sanitized-write',
    'fullscreen',
  ]);

  ses.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(allowedPermissions.has(permission));
  });

  ses.setPermissionCheckHandler((_webContents, permission) => {
    return allowedPermissions.has(permission);
  });

  // Enable getDisplayMedia() inside Electron for native system/desktop loopback audio capture
  ses.setDisplayMediaRequestHandler(async (_request, callback) => {
    try {
      const sources = await desktopCapturer.getSources({ types: ['screen', 'window'] });
      const primary = sources[0];
      if (!primary) {
        callback({});
        return;
      }
      // On Windows and macOS 13+, 'loopback' captures native desktop audio cleanly
      callback({ video: primary, audio: 'loopback' });
    } catch (_err) {
      callback({});
    }
  });
}

function buildAppMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac
      ? [
          {
            label: app.name,
            submenu: [
              { role: 'about' },
              { type: 'separator' },
              { role: 'services' },
              { type: 'separator' },
              { role: 'hide' },
              { role: 'hideOthers' },
              { role: 'unhide' },
              { type: 'separator' },
              { role: 'quit' },
            ],
          },
        ]
      : []),
    {
      label: 'File',
      submenu: [isMac ? { role: 'close' } : { role: 'quit' }],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { type: 'separator' },
        { role: 'toggleDevTools' },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        ...(isMac ? [{ type: 'separator' }, { role: 'front' }] : [{ role: 'close' }]),
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 360,
    minHeight: 540,
    title: 'ASCII Audio Visualizer',
    backgroundColor: '#0b0d12',
    icon: ICON_PATH,
    autoHideMenuBar: process.platform !== 'darwin',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  mainWindow.loadFile(path.join(APP_ROOT, 'index.html'));

  // Open any external links safely in the user's default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('audio:request-mic-access', async () => {
  if (process.platform === 'darwin' && systemPreferences.askForMediaAccess) {
    try {
      const granted = await systemPreferences.askForMediaAccess('microphone');
      return { granted, platform: process.platform };
    } catch (_err) {
      return { granted: false, platform: process.platform };
    }
  }
  return { granted: true, platform: process.platform };
});

app.whenReady().then(() => {
  configureMediaPermissions();
  buildAppMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
