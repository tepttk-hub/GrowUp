import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron'
import { join } from 'path'
import { readFile, writeFile, mkdir, readdir } from 'fs/promises'
import { existsSync } from 'fs'

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged
const appIconPath = () => isDev
  ? join(app.getAppPath(), 'build', 'icon.png')
  : join(process.resourcesPath, 'icon.png')

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    fullscreen: true,
    icon: appIconPath(),
    autoHideMenuBar: true,
    frame: true,
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      webSecurity: true,
    },
  })

  if (isDev && process.env['VITE_DEV_SERVER_URL']) {
    mainWindow.loadURL(process.env['VITE_DEV_SERVER_URL'])
  } else {
    const indexPath = join(__dirname, '../../dist/index.html')
    if (existsSync(indexPath)) {
      mainWindow.loadFile(indexPath)
    } else {
      dialog.showErrorBox(
        'Grow a Life - arquivos ausentes',
        'O aplicativo não encontrou o build do jogo. Execute o iniciador novamente.',
      )
      app.quit()
      return
    }
  }

  mainWindow.maximize()

  mainWindow.once('ready-to-show', () => {
    mainWindow?.setFullScreen(true)
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

const getSavesDir = () => join(app.getPath('userData'), 'saves')

async function ensureSavesDir() {
  const dir = getSavesDir()
  if (!existsSync(dir)) {
    await mkdir(dir, { recursive: true })
  }
  return dir
}

// IPC Handlers
ipcMain.handle('growup:saveGame', async (_event, slot: number, data: string) => {
  try {
    if (typeof slot !== 'number' || slot < 0 || slot > 9) {
      return { success: false, error: 'Invalid slot' }
    }
    if (typeof data !== 'string' || data.length > 10_000_000) {
      return { success: false, error: 'Invalid data' }
    }
    const dir = await ensureSavesDir()
    const filePath = join(dir, `save_${slot}.json`)
    const backupPath = join(dir, `save_${slot}.backup.json`)
    // Atomic write: write backup first, then main
    if (existsSync(filePath)) {
      const existing = await readFile(filePath, 'utf-8')
      await writeFile(backupPath, existing, 'utf-8')
    }
    await writeFile(filePath, data, 'utf-8')
    return { success: true }
  } catch (e) {
    return { success: false, error: String(e) }
  }
})

ipcMain.handle('growup:loadGame', async (_event, slot: number) => {
  try {
    if (typeof slot !== 'number' || slot < 0 || slot > 9) {
      return { success: false, error: 'Invalid slot' }
    }
    const dir = await ensureSavesDir()
    const filePath = join(dir, `save_${slot}.json`)
    if (!existsSync(filePath)) {
      return { success: false, error: 'No save found' }
    }
    const data = await readFile(filePath, 'utf-8')
    return { success: true, data }
  } catch (e) {
    // Attempt backup recovery
    try {
      const dir = getSavesDir()
      const backupPath = join(dir, `save_${slot}.backup.json`)
      if (existsSync(backupPath)) {
        const data = await readFile(backupPath, 'utf-8')
        return { success: true, data, recoveredFromBackup: true }
      }
    } catch {}
    return { success: false, error: String(e) }
  }
})

ipcMain.handle('growup:listSaveSlots', async () => {
  try {
    const dir = await ensureSavesDir()
    const files = await readdir(dir)
    const slots: Array<{ slot: number; exists: boolean }> = []
    for (let i = 0; i <= 9; i++) {
      slots.push({ slot: i, exists: files.includes(`save_${i}.json`) })
    }
    return { success: true, slots }
  } catch (e) {
    return { success: false, error: String(e) }
  }
})

ipcMain.handle('growup:getApplicationVersion', () => {
  return { success: true, version: app.getVersion() }
})

app.setAppUserModelId('com.growup.v2')

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
