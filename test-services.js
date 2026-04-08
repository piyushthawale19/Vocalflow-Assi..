const DeepgramService = require('./services/deepgramService');
const GroqService = require('./services/groqService');
const RecorderService = require('./services/recorder');
const InjectorService = require('./services/injector');
const config = require('./config');

async function testServices() {
  console.log('--- VocalFlow Service Suite ---');

  const dgKeyValid = config.deepgramApiKey && !config.deepgramApiKey.includes('YOUR_');
  const gqKeyValid = config.groqApiKey && !config.groqApiKey.includes('YOUR_');
  
  console.log(`[Config] Deepgram key: ${dgKeyValid ? 'CONFIGURED' : 'UNCONFIGURED'}`);
  console.log(`[Config] Groq key: ${gqKeyValid ? 'CONFIGURED' : 'UNCONFIGURED'}`);

  DeepgramService.init(config.deepgramApiKey);
  console.log('[Deepgram] Running transcription test...');
  try {
    await DeepgramService.transcribe(Buffer.alloc(1024)); 
    console.log('[Deepgram] Transcription: PASS');
  } catch (err) {
    console.log(`[Deepgram] Transcription: FAIL (${err.message})`);
  }

  GroqService.init(config.groqApiKey);
  console.log('[Groq] Running processing test...');
  try {
    const output = await GroqService.processText('test');
    console.log('[Groq] Processing: PASS');
  } catch (err) {
    console.log(`[Groq] Processing: FAIL (${err.message})`);
  }

  console.log('[Recorder] Running lifecycle test...');
  try {
    RecorderService.startRecording();
    await RecorderService.stopRecording();
    console.log('[Recorder] Lifecycle: PASS');
  } catch (err) {
    console.log(`[Recorder] Lifecycle: FAIL (${err.message})`);
  }

  console.log('[Injector] Running shell injection test...');
  try {
    await InjectorService.injectText('TEST');
    console.log('[Injector] Shell Injection: PASS');
  } catch (err) {
    console.log(`[Injector] Shell Injection: FAIL (${err.message})`);
  }

  console.log('--- Test Suite Finished ---');
}

testServices();
