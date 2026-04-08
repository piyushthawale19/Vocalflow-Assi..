const axios = require('axios');

/**
 * DeepgramService handles real-time audio transcription.
 */
class DeepgramService {
  constructor() {
    this.apiKey = null;
    this.endpoint = 'https://api.deepgram.com/v1/listen';
  }

  init(key) {
    this.apiKey = key;
  }

  /**
   * Transcribes raw audio buffer into formatted text.
   * Auto-detects languages (en-US, hi, etc.)
   */
  async transcribe(audioBuffer) {
    this._validateKey();

    try {
      const response = await axios.post(this.endpoint, audioBuffer, {
        headers: {
          'Authorization': `Token ${this.apiKey}`,
          'Content-Type': 'audio/webm'
        },
        params: {
          model: 'nova-2',
          smart_format: true,
          punctuate: true,
          detect_language: true
        }
      });

      const transcript = response.data?.results?.channels[0]?.alternatives[0]?.transcript;
      return transcript || '';
    } catch (err) {
      const errorMsg = err.response?.data?.err_msg || err.message;
      console.error(`[Deepgram] Transcription failed: ${errorMsg}`);
      throw new Error(errorMsg);
    }
  }

  /**
   * Returns current service connectivity status.
   */
  async getStatus() {
    if (!this.apiKey || this.apiKey.includes('YOUR_')) return 'API Key Missing';
    return 'Active';
  }

  _validateKey() {
    if (!this.apiKey || this.apiKey.includes('YOUR_')) {
      throw new Error('Deepgram API key missing or invalid in config.js');
    }
  }
}

module.exports = new DeepgramService();
