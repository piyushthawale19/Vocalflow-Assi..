const axios = require('axios');

/**
 * GroqService provides AI-driven text refinement (grammar, formatting).
 */
class GroqService {
  constructor() {
    this.apiKey = null;
    this.endpoint = 'https://api.groq.com/openai/v1/chat/completions';
  }

  init(key) {
    this.apiKey = key;
  }

  async processText(text) {
    if (!this.apiKey || this.apiKey.includes('YOUR_')) return text;

    try {
      const response = await axios.post(this.endpoint, {
        model: 'mixtral-8x7b-32768',
        messages: [
          {
            role: 'system',
            content: 'You are a professional writing assistant. Clean up the following transcript: fix grammar, punctuation, and slight errors. Return ONLY the corrected text. Keep the original language (English or Hindi).'
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.3
      }, {
        headers: { 'Authorization': `Bearer ${this.apiKey}` }
      });

      return response.data?.choices[0]?.message?.content?.trim() || text;
    } catch (err) {
      console.error('[Groq] Correction failed:', err.message);
      return text;
    }
  }

  async getStatus() {
    if (!this.apiKey || this.apiKey.includes('YOUR_')) return 'API Key Missing';
    return 'Active';
  }
}

module.exports = new GroqService();
