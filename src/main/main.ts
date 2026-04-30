import { app, BrowserWindow, ipcMain, protocol, net } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { DownloaderService } from './downloader';

// Initialize downloader
const downloader = new DownloaderService();

// Register protocol before app is ready
protocol.registerSchemesAsPrivileged([
  { scheme: 'media', privileges: { bypassCSP: true, supportFetchAPI: true, stream: true } }
]);

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    fullscreen: true, // as requested
    frame: false, // frameless
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true // Required for web zones
    }
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // Implement cursor hiding on inactivity
  // This is better done in renderer via CSS/JS, but we can do it later.
}

app.whenReady().then(() => {
  // Handle 'media://' protocol
  protocol.handle('media', (request) => {
    // media://filename.ext
    const urlStr = request.url.slice('media://'.length);
    const decodedUrl = decodeURI(urlStr);
    const filePath = path.join(downloader.getCacheDir(), decodedUrl);
    return net.fetch('file://' + filePath);
  });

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

// IPC Handlers
ipcMain.handle('get-config', async () => {
  try {
    const configPath = path.join(app.getAppPath(), 'assets', 'config.json');
    if (fs.existsSync(configPath)) {
      const data = fs.readFileSync(configPath, 'utf8');
      return JSON.parse(data);
    } else {
      throw new Error(`Config file not found at ${configPath}`);
    }
  } catch (error: any) {
    console.error('Failed to read config:', error);
    return { error: error.message };
  }
});

ipcMain.handle('download-media', async (event, url: string, id: string) => {
  const filePath = await downloader.downloadFile(url, id);
  if (filePath) {
    const filename = path.basename(filePath);
    return `media://${filename}`;
  }
  return null; // download failed
});
