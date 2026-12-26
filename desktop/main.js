// The Windows app: one window around the browser game, with the save kept in a file.
const { app, BrowserWindow, dialog, ipcMain, Menu, protocol, session, shell } = require('electron');
const fs = require('fs'), path = require('path');
const saves = require('./saves');

// Works when Steam starts the game. Anywhere else this fails, and the game runs without Steam.
let steam = null;
try { steam = require('steamworks.js').init(); } catch (e) { console.log('Steam not connected:', e.message || e); }

// Steam Cloud syncs %APPDATA%\Dogear Duel\save\save.json. Changing this path strands existing saves.
app.setPath('userData', process.env.DOGEAR_DATA || path.join(app.getPath('appData'), 'Dogear Duel'));
const file = path.join(app.getPath('userData'), 'save', 'save.json');
const GAME = path.join(__dirname, 'game');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'; form-action 'none'";

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

let win = null, loaded = null;

async function serve(req) {
  const name = decodeURIComponent(new URL(req.url).pathname).replace(/^\/$/, '/index.html');
  const at = path.join(GAME, name), type = TYPES[path.extname(at)];
  if (!at.startsWith(GAME + path.sep) || !type) return new Response('', { status: 404 });
  try {
    return new Response(await fs.promises.readFile(at), { headers: { 'content-type': type, 'content-security-policy': CSP } });
  } catch (e) { return new Response('', { status: 404 }); }
}

function open() {
  let full = false;
  try { full = JSON.parse(loaded).set.full === true; } catch (e) {}
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 640, minHeight: 480, useContentSize: true, fullscreen: full, show: false,
    backgroundColor: '#7cc9c3', title: 'Dogear Duel', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: !app.isPackaged, spellcheck: false }
  });
  win.once('ready-to-show', () => win.show());
  for (const n of ['enter-full-screen', 'leave-full-screen']) win.on(n, () => win.webContents.send('full', win.isFullScreen()));
  win.on('closed', () => { win = null; });
  win.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown' || k.isAutoRepeat) return;
    if (k.key === 'F11' || k.key === 'Enter' && k.alt) { e.preventDefault(); win.setFullScreen(!win.isFullScreen()); }
  });
  // Links open in the player's own browser, never inside the game.
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://game/')) e.preventDefault(); });
  win.loadURL('app://game/');
}

ipcMain.on('start', e => { e.returnValue = { save: loaded, full: !!win?.isFullScreen() }; });
ipcMain.handle('save', (e, text) => {
  try { saves.write(file, text); loaded = text; return true; } catch (err) { console.error('save failed', err); return false; }
});
ipcMain.on('full', (e, on) => win?.setFullScreen(on === true));
ipcMain.on('unlock', (e, ids) => {
  if (!steam || !Array.isArray(ids)) return;
  for (const id of ids) try { if (!steam.achievement.isActivated(id)) steam.achievement.activate(id); } catch (err) { console.error('achievement failed', id, err); }
});
ipcMain.on('quit', () => app.quit());

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    try { loaded = saves.read(file); } catch (e) {
      // Starting anyway would write a new game over a save that is still there.
      dialog.showErrorBox('Dogear Duel', `Your saved game can't be opened, so the game was not started. Nothing was changed.\n\n${file}\n${e.message}`);
      return app.quit();
    }
    session.defaultSession.setPermissionRequestHandler((wc, what, done) => done(false));
    // The spell checker downloads word lists from Google unless it is off and has no languages.
    session.defaultSession.setSpellCheckerLanguages([]);
    session.defaultSession.setSpellCheckerEnabled(false);
    protocol.handle('app', serve);
    open();
  });
}
