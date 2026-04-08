const { GlobalKeyboardListener } = require('node-global-key-listener');

class HotkeyService {
  constructor() {
    this.targetKey = 'LEFT ALT';
    this.isPressed = false;
    this.holdCallback = null;
    this.releaseCallback = null;
    this.listener = new GlobalKeyboardListener();
  }

  /**
   * Initialize with a key name (e.g. 'LEFT ALT', 'F8', etc.)
   */
  init(keyName) {
    if (keyName) this.targetKey = keyName;
    console.log(`[Hotkey] Waiting for ${this.targetKey}...`);

    this.listener.addListener((e) => {
      // Log all keys to help debug if ALT name differs
      console.log(`[Hotkey] Key: ${e.name} State: ${e.state}`);

      if (e.name !== this.targetKey && e.name !== 'RIGHT ALT') return;

      if (e.state === 'DOWN' && !this.isPressed) {
        this.isPressed = true;
        console.log('[Hotkey] Triggered (DOWN)');
        if (this.holdCallback) this.holdCallback();
      } else if (e.state === 'UP' && this.isPressed) {
        this.isPressed = false;
        console.log('[Hotkey] Released (UP)');
        if (this.releaseCallback) this.releaseCallback();
      }
    });
  }

  onHold(callback) {
    this.holdCallback = callback;
  }

  onRelease(callback) {
    this.releaseCallback = callback;
  }

  destroy() {
    if (this.listener) {
      this.listener.kill();
    }
  }
}

module.exports = new HotkeyService();

