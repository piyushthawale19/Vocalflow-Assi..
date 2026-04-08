require('dotenv').config();

module.exports = {
  // API keys loaded from .env for security
  deepgramApiKey: process.env.DEEPGRAM_API_KEY,
  groqApiKey: process.env.GROQ_API_KEY,

  // Audio configuration
  audio: {
    sampleRate: 16000,
    channels: 1,
    threshold: 0,
    recordProgram: 'sox' // Requires Sox to be installed on system path
  },

  // App settings
  hotkey: {
    name: 'LEFT ALT' // Key name for detection
  }
};
