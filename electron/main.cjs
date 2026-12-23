const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');

const BASE = 'http://localhost:8080';     // the shop server; change it when the shop goes online
const isDev = !app.isPackaged;
let auth = null;                          // "Basic ..." lives only here, never in the page
let streamAbort = null;

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 980, minHeight: 640,
    title: 'Veloura Inventory', backgroundColor: '#0e0e10',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  if (isDev) win.loadURL('http://localhost:5173');
  else win.loadFile(path.join(__dirname, '../dist/index.html'));
}

const parse = text => { try { return JSON.parse(text); } catch { return { message: text }; } };

ipcMain.handle('login', async (event, { email, password }) => {
  const header = 'Basic ' + Buffer.from(email + ':' + password, 'utf8').toString('base64');
  try {
    const res = await fetch(BASE + '/api/admin/whoami', { headers: { Authorization: header } });
    if (!res.ok) return { ok: false, status: res.status };
    auth = header;
    startStream(BrowserWindow.fromWebContents(event.sender));
    return { ok: true, user: await res.json() };
  } catch {
    return { ok: false, status: 0 };
  }
});

ipcMain.handle('logout', () => { auth = null; if (streamAbort) streamAbort.abort(); });

// The page may only call the admin API of our own server
ipcMain.handle('request', async (_event, { method = 'GET', path: p, body }) => {
  if (!auth) return { ok: false, status: 401, data: null };
  let url;
  try { url = new URL(p, BASE); } catch { return { ok: false, status: 400, data: null }; }
  if (url.origin !== new URL(BASE).origin || !url.pathname.startsWith('/api/admin/')) return { ok: false, status: 400, data: null };
  try {
    const res = await fetch(url, {
      method, headers: { Authorization: auth, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    return { ok: res.ok, status: res.status, data: text ? parse(text) : null };
  } catch {
    return { ok: false, status: 0, data: { message: 'The server is not reachable.' } };
  }
});

// Live stock messages from the server, with automatic reconnection
async function startStream(win) {
  if (streamAbort) streamAbort.abort();
  const ctrl = new AbortController();
  streamAbort = ctrl;
  while (!ctrl.signal.aborted && auth) {
    try {
      const res = await fetch(BASE + '/api/admin/stock/stream', {
        headers: { Authorization: auth, Accept: 'text/event-stream' }, signal: ctrl.signal
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      win.webContents.send('live', { state: 'on' });
      const reader = res.body.getReader(), decoder = new TextDecoder();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let end;
        while ((end = buffer.indexOf('\n\n')) >= 0) {
          const block = buffer.slice(0, end);
          buffer = buffer.slice(end + 2);
          const name = /^event:\s*(.*)$/m.exec(block)?.[1];
          const data = /^data:\s*(.*)$/m.exec(block)?.[1];
          if (name === 'stock' && data) win.webContents.send('stock', parse(data));
        }
      }
    } catch {
      if (ctrl.signal.aborted) return;
    }
    if (!win.isDestroyed()) win.webContents.send('live', { state: 'off' });
    await new Promise(r => setTimeout(r, 3000));       // try again in 3 seconds
  }
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });