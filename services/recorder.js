const record = require('node-record-lpcm16');
const config = require('../config');

class RecorderService {
  constructor() {
    this.audioProcess = null;
    this.chunks = [];
  }

  startRecording() {
    this.chunks = [];
    
    try {
      this.audioProcess = record.record({
        sampleRate: config.audio.sampleRate || 16000,
        channels: config.audio.channels || 1,
        threshold: config.audio.threshold || 0,
        recordProgram: process.platform === 'win32' ? 'sox' : 'rec'
      });

      this.audioProcess.stream()
        .on('data', chunk => this.chunks.push(chunk))
        .on('error', err => {
          console.error('[Recorder] Stream error:', err.message);
          if (err.code === 'ENOENT') {
            console.error('[Recorder] Sox is missing. Please install Sox on your system path.');
          }
        });
      
      console.log('[Recorder] Session started');
    } catch (error) {
      console.error('[Recorder] Start error:', error);
    }
  }

  async stopRecording() {
    if (!this.audioProcess) return null;

    return new Promise((resolve) => {
      try {
        this.audioProcess.stop();
      } catch (err) {
        console.warn('[Recorder] Stop error (likely process already dead):', err.message);
      }
      this.audioProcess = null;
      
      setTimeout(() => {
        if (this.chunks.length === 0) return resolve(null);
        
        const audioBuffer = Buffer.concat(this.chunks);
        this.chunks = []; 
        resolve(audioBuffer);
      }, 200);
    });
  }
}

module.exports = new RecorderService();
