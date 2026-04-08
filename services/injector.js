const clipboard = require('clipboardy');
const { exec } = require('child_process');

class InjectorService {
  async injectText(text) {
    if (!text || text.trim().length === 0) return;

    try {
      // 1. Snapshot existing clipboard
      const originalContent = await clipboard.read().catch(() => '');

      // 2. Prepare for paste
      await clipboard.write(text);

      // 3. Trigger Ctrl+V via PS (Native Shell is more reliable on Win)
      this._simulatePaste(() => {
        // 4. Restore original clipboard after a grace period
        setTimeout(async () => {
          await clipboard.write(originalContent).catch(() => {});
        }, 1000);
      });

    } catch (error) {
      console.error('[Injector] Failure:', error.message);
    }
  }

  _simulatePaste(onComplete) {
    // We use a small delay for the clipboard write to be registered by the OS
    const command = `powershell -command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^v')"`;
    
    setTimeout(() => {
      exec(command, (error) => {
        if (error) console.error('[Injector] PS Error:', error.message);
        if (onComplete) onComplete();
      });
    }, 200);
  }
}

module.exports = new InjectorService();
