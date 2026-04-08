# 🎙️ VocalFlow Win

**VocalFlow Win** is a production-grade voice-to-text dictation utility for Windows. It allows you to speak your thoughts and have them instantly transcribed and injected into any active application using AI power.

Built with **Electron**, **React**, and **Deepgram**, it provides a seamless, high-performance experience for hands-free typing.

---

## ✨ Key Features

- **Global Hotkey Detection**: Trigger dictation with a single keypress (`LEFT ALT` by default).
- **AI-Powered Transcription**: High-accuracy results using Deepgram's Nova-2 model.
- **Contextual Processing**: Integrated with Groq for smart punctuation and text refinement.
- **Auto-Injection**: Automatically types the transcribed text into your current focused window.
- **Low Latency**: Optimized audio pipeline for near-instant results.

---

## 🚀 Quick Start

Use these commands to manage your project:

[![Install](https://img.shields.io/badge/Command-npm_install-blue?style=for-the-badge&logo=npm)](https://www.npmjs.com/)
[![Start](https://img.shields.io/badge/Command-npm_start-green?style=for-the-badge&logo=electron)](https://www.electronjs.org/)
[![Dev](https://img.shields.io/badge/Command-npm_run_dev-orange?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Build](https://img.shields.io/badge/Command-npm_run_build-purple?style=for-the-badge&logo=vite)](https://vitejs.dev/)

---

## 🛠️ Installation & Setup

### Prerequisites
1. **Node.js**: Ensure you have Node installed.
2. **Sox (Sound eXchange)**: Required for high-quality audio capture.
   - [Download Sox here](https://sourceforge.net/projects/sox/files/sox/) and add it to your System PATH.

### 1. Configure API Keys
Edit `config.js` in the root directory and add your API keys:
```js
module.exports = {
  deepgramApiKey: 'YOUR_DEEPGRAM_KEY',
  groqApiKey: 'YOUR_GROQ_KEY',
  // ...
};
```

### 2. Launching the App
Run the following buttons (commands) in your terminal:

```bash
# First, install the dependencies
npm install

# Then, launch the application
npm start
```

---

## 🎹 How to Use

1. Launch the application.
2. Select any text box (Notepad, Browser, Slack, etc.).
3. **Press and Hold `LEFT ALT`** (or your configured hotkey).
4. Speak your message.
5. **Release `LEFT ALT`** to stop recording.
6. Watch as the text is automatically typed for you!

---

## 📁 Project Structure

- `main/`: Electron main process and system integrations (hotkeys, recording).
- `renderer/`: Vite/React frontend for UI and settings.
- `services/`: Core logic for API communication (Deepgram + Groq).
- `config.js`: Central configuration for keys and audio settings.

---

## 🔗 Resources

- [Deepgram Documentation](https://developers.deepgram.com/)
- [Groq AI Console](https://console.groq.com/)
- [Electron JS](https://www.electronjs.org/)

---

<div align="center">
  <sub>Built with ❤️ by the VocalFlow Team</sub>
</div>
