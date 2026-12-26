// What the game may ask the app for. game.js reads this as `desktop`.
const { contextBridge, ipcRenderer } = require('electron');
const start = ipcRenderer.sendSync('start');
let full = start.full;
const told = [];
ipcRenderer.on('full', (e, on) => { full = on; told.forEach(f => f()); });
contextBridge.exposeInMainWorld('desktop', {
  loaded: start.save,
  save: text => ipcRenderer.invoke('save', text),
  isFull: () => full,
  setFull: on => ipcRenderer.send('full', on),
  onFull: f => { told.push(f); },
  unlock: ids => ipcRenderer.send('unlock', ids),
  quit: () => ipcRenderer.send('quit')
});
