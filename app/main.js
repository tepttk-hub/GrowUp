const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 1024,
    minHeight: 700,
    title: "GROWUP - Simulador de Vida Através da História",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    console.log(`[RENDERER CONSOLE] ${message} (${sourceId}:${line})`);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Handler de IPC para Save em Disco
const getSaveFilePath = () => {
  return path.join(app.getPath('userData'), 'growup_save.json');
};

ipcMain.handle('save-game', async (event, saveData) => {
  try {
    const savePath = getSaveFilePath();
    fs.writeFileSync(savePath, JSON.stringify(saveData, null, 2), 'utf-8');
    console.log(`💾 Save gravado em disco com sucesso: ${savePath}`);
    return { success: true, path: savePath };
  } catch (err) {
    console.error('❌ Erro ao salvar jogo em disco:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('load-game', async () => {
  try {
    const savePath = getSaveFilePath();
    if (!fs.existsSync(savePath)) {
      return { success: false, reason: 'Arquivo de save não encontrado' };
    }
    const rawData = fs.readFileSync(savePath, 'utf-8');
    const saveData = JSON.parse(rawData);
    console.log(`📂 Save carregado do disco: ${savePath}`);
    return { success: true, data: saveData };
  } catch (err) {
    console.error('❌ Erro ao carregar save:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('get-app-info', async () => {
  return { version: app.getVersion(), name: "GROWUP" };
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
