const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  onRecordingStateChange: (callback) => ipcRenderer.on('recording-state', (_event, state) => callback(state)),
  onBalanceUpdate: (callback) => ipcRenderer.on('balance-update', (_event, data) => callback(data)),
  requestBalances: () => ipcRenderer.send('request-balances'),
  toggleGroq: (enabled) => ipcRenderer.send('toggle-groq', enabled),
  onTranscriptionResult: (callback) => ipcRenderer.on('transcription-result', (_event, data) => callback(data)),
  sendAudio: (buffer) => ipcRenderer.send('process-audio', buffer),
  send: (channel, data) => ipcRenderer.send(channel, data)
});
