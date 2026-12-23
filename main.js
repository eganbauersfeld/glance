// Glance desktop shell: native window, file associations, save and print dialogs.
const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const MIME = {
  '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.bmp': 'image/bmp', '.svg': 'image/svg+xml',
};
const FILTERS = {
  pdf: { name: 'PDF document', extensions: ['pdf'] }, png: { name: 'PNG image', extensions: ['png'] },
  jpg: { name: 'JPEG image', extensions: ['jpg', 'jpeg'] }, webp: { name: 'WebP image', extensions: ['webp'] },
  zip: { name: 'Zip archive', extensions: ['zip'] },
};

let win = null;
let rendererReady = false;
let lastDir = null;
const pending = [];

// Files passed on the command line, which is how Windows hands a double-clicked file to its default app.
function filesFromArgv(argv) {
  return argv.slice(app.isPackaged ? 1 : 2).filter((a) => {
    if (a.startsWith('-')) return false;
    try { return fs.statSync(a).isFile() && MIME[path.extname(a).toLowerCase()]; } catch { return false; }
  });
}

function readForRenderer(p) {
  p = path.resolve(p);
  lastDir = path.dirname(p);
  return { name: path.basename(p), path: p, type: MIME[path.extname(p).toLowerCase()], data: fs.readFileSync(p) };
}

// fromShell: the file came from Explorer (double-click / Open with), not from inside the app.
function sendFiles(list, fromShell) {
  if (!list.length) return;
  if (win && rendererReady) {
    const files = [];
    for (const p of list) { try { files.push(readForRenderer(p)); } catch (e) { console.error(e); } }
    win.webContents.send('open-files', files, !!fromShell);
  } else pending.push(...list);
}

// Write via a temp file and rename, so a failed save can't leave a half-written original behind.
function writeSafely(target, buf) {
  const tmp = `${target}.glance-${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, target);
  } catch (e) {
    try { fs.unlinkSync(tmp); } catch {}
    // Rename can fail when another app (or OneDrive) has the file open; fall back to writing in place.
    fs.writeFileSync(target, buf);
  }
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  // A second double-click opens the file in the window that's already running.
  app.on('second-instance', (_e, argv) => {
    sendFiles(filesFromArgv(argv), true);
    if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null); // the app draws its own toolbar
    win = new BrowserWindow({
      width: 1280, height: 860, minWidth: 720, minHeight: 480,
      title: 'Glance', backgroundColor: '#f3f3f3',
      icon: path.join(__dirname, 'build', 'icon.png'),
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true },
    });
    win.loadFile(path.join(__dirname, 'app', 'index.html'));
    // Links open in the normal browser, never inside the app.
    win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    win.webContents.on('will-navigate', (e) => e.preventDefault());
    // F12 for developer tools while you're building it.
    win.webContents.on('before-input-event', (_e, input) => { if (input.type === 'keyDown' && input.key === 'F12') win.webContents.toggleDevTools(); });
    pending.push(...filesFromArgv(process.argv));
  });

  ipcMain.on('ready', () => { rendererReady = true; const list = pending.splice(0); sendFiles(list, true); });

  ipcMain.handle('save', async (_e, { filename, data }) => {
    try {
      const ext = path.extname(filename).slice(1).toLowerCase();
      const r = await dialog.showSaveDialog(win, {
        defaultPath: path.join(lastDir || app.getPath('documents'), filename),
        filters: FILTERS[ext] ? [FILTERS[ext]] : [],
      });
      if (r.canceled || !r.filePath) return { status: 'declined' };
      fs.writeFileSync(r.filePath, Buffer.from(data));
      lastDir = path.dirname(r.filePath);
      return { status: 'saved', path: r.filePath };
    } catch (e) {
      return { status: 'error', message: String(e.message || e) };
    }
  });

  // Ctrl+S: write back over a file the user opened. Only existing files of a type Glance opens.
  ipcMain.handle('save-to', async (_e, { filePath, data }) => {
    try {
      const p = path.resolve(String(filePath || ''));
      if (!MIME[path.extname(p).toLowerCase()] || !fs.statSync(p).isFile()) return { status: 'error', message: 'Not a file Glance can save over' };
      writeSafely(p, Buffer.from(data));
      return { status: 'saved', path: p };
    } catch (e) {
      return { status: 'error', message: String(e.code === 'EBUSY' || e.code === 'EPERM' ? 'the file is open in another app' : e.message || e) };
    }
  });

  ipcMain.handle('confirm', async (_e, { message, detail, buttons }) => {
    const r = await dialog.showMessageBox(win, { type: 'question', message, detail, buttons, defaultId: 0, cancelId: buttons.length - 1, noLink: true, title: 'Glance' });
    return r.response;
  });

  ipcMain.handle('print', () => new Promise((resolve) => win.webContents.print({}, (ok) => resolve(ok))));

  app.on('window-all-closed', () => app.quit());
}
