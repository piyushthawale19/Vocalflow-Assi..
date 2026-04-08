import React, { useState, useEffect, useRef } from 'react';

const APP_THEME = {
  primary: '#8b5cf6',
  secondary: '#ec4899',
  bg: '#09090b',
  card: '#18181b',
  text: '#ffffff',
  textMuted: '#a1a1aa',
  success: '#10b981',
  error: '#f43f5e'
};

const App = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [history, setHistory] = useState([]);
  const [deepgramStatus, setDeepgramStatus] = useState('Checking...');
  const [groqStatus, setGroqStatus] = useState('Checking...');
  const [groqEnabled, setGroqEnabled] = useState(true);

  const mediaRecorder = useRef(null);
  const audioChunks = useRef([]);

  useEffect(() => {
    // Initial balance/status check
    window.electronAPI?.requestBalances();

    // Listen for recording state from global hotkey
    const removeListener = window.electronAPI?.onRecordingStateChange((state) => {
      console.log('[UI] Recording triggered:', state);
      setIsRecording(state);
      state ? startMic() : stopMic();
    });

    // Listen for transcription results
    window.electronAPI?.onTranscriptionResult((data) => {
      setHistory(prev => [data, ...prev].slice(0, 5));
    });

    // Update status indicators
    window.electronAPI?.onBalanceUpdate(({ type, value }) => {
      if (type === 'deepgram') setDeepgramStatus(value);
      if (type === 'groq') setGroqStatus(value);
    });

    return () => {
      if (removeListener) removeListener();
    };
  }, []);

  const startMic = async () => {
    window.electronAPI?.send('log-message', 'startMic called');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      window.electronAPI?.send('log-message', 'Mic stream acquired');
      audioChunks.current = [];
      mediaRecorder.current = new MediaRecorder(stream, { mimeType: 'audio/webm' });

      mediaRecorder.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.current.push(e.data);
      };

      mediaRecorder.current.onstop = async () => {
        window.electronAPI?.send('log-message', 'MediaRecorder stopped');
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/webm' });
        const buffer = await audioBlob.arrayBuffer();
        window.electronAPI?.sendAudio(buffer);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.current.start();
      window.electronAPI?.send('log-message', 'MediaRecorder started');
    } catch (err) {
      window.electronAPI?.send('log-message', `Mic Error: ${err.message}`);
      console.error('[UI] Mic Error:', err);
      setDeepgramStatus('Mic Error');
    }
  };

  const stopMic = () => {
    if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
      mediaRecorder.current.stop();
    }
  };

  const toggleRecording = () => {
    const nextState = !isRecording;
    setIsRecording(nextState);
    nextState ? startMic() : stopMic();
  };

  const toggleGroq = () => {
    const next = !groqEnabled;
    setGroqEnabled(next);
    window.electronAPI?.toggleGroq(next);
  };

  const closeApp = () => window.electronAPI?.send('close-app', null);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.brand}>
          <div style={styles.brandDot} />
          <span>VocalFlow</span>
        </div>
        <button onClick={closeApp} style={styles.closeBtn}>×</button>
      </header>

      <main style={styles.main}>
        <section style={styles.orbSection}>
          <div 
            onClick={toggleRecording}
            style={{
              ...styles.orb,
              background: isRecording 
                ? `linear-gradient(135deg, ${APP_THEME.secondary}, ${APP_THEME.primary})`
                : '#27272a',
              boxShadow: isRecording ? `0 0 30px ${APP_THEME.primary}44` : 'none',
              animation: isRecording ? 'pulse 1.5s infinite ease-in-out' : 'none'
            }}
          />
          <p style={styles.hint}>
            {isRecording ? 'Listening...' : <>Hold <span style={styles.key}>ALT</span> to Dictate</>}
          </p>
        </section>

        <section style={styles.historySection}>
          <h2 style={styles.sectionTitle}>Recent activity</h2>
          <div style={styles.historyList}>
            {history.length === 0 ? (
              <p style={styles.emptyText}>Standing by...</p>
            ) : (
              history.map((item, id) => (
                <div key={id} style={styles.historyItem}>
                  <div style={styles.itemMeta}>
                    <span>{item.timestamp}</span>
                    <span style={styles.itemLabel}>{groqEnabled ? 'REFINED' : 'RAW'}</span>
                  </div>
                  <p style={styles.itemText}>{item.refined}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <footer style={styles.footer}>
          <div style={styles.statusRow}>
            <span>Deepgram Engine</span>
            <span style={{ 
              color: deepgramStatus.includes('Missing') || deepgramStatus.includes('Error') 
                ? APP_THEME.error : APP_THEME.success 
            }}>
              {deepgramStatus}
            </span>
          </div>
          <div style={styles.statusRow}>
            <span>Groq AI Polish</span>
            <span style={{ 
              color: groqStatus.includes('Missing') || groqStatus.includes('Error') 
                ? APP_THEME.error : APP_THEME.success 
            }}>
              {groqStatus}
            </span>
          </div>
          
          <div style={styles.divider} />
          
          <div style={styles.controlRow}>
            <span>Mode</span>
            <button 
              onClick={toggleGroq}
              style={{
                ...styles.toggleBtn,
                background: groqEnabled ? APP_THEME.primary : '#3f3f46'
              }}
            >
              {groqEnabled ? 'AI POLISH' : 'RAW TEXT'}
            </button>
          </div>
        </footer>
      </main>

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); opacity: 0.9; }
          50% { transform: scale(1.08); opacity: 1; }
          100% { transform: scale(1); opacity: 0.9; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    background: APP_THEME.bg,
    color: APP_THEME.text,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    overflow: 'hidden',
    WebkitAppRegion: 'drag'
  },
  header: {
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 20px',
    borderBottom: '1px solid #1f1f23'
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '600',
    letterSpacing: '-0.02em'
  },
  brandDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: APP_THEME.primary
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: APP_THEME.textMuted,
    fontSize: '20px',
    cursor: 'pointer',
    WebkitAppRegion: 'no-drag'
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 20px',
    gap: '24px',
    overflowY: 'auto',
    WebkitAppRegion: 'no-drag'
  },
  orbSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px'
  },
  orb: {
    width: '70px',
    height: '70px',
    borderRadius: '50%',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
  },
  hint: {
    fontSize: '13px',
    color: APP_THEME.textMuted
  },
  key: {
    background: '#27272a',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 'bold',
    color: APP_THEME.text
  },
  historySection: {
    flex: 1,
    background: APP_THEME.card,
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column'
  },
  sectionTitle: {
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: APP_THEME.textMuted,
    marginBottom: '12px'
  },
  historyList: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  emptyText: {
    fontSize: '13px',
    color: '#3f3f46',
    textAlign: 'center',
    marginTop: '20px'
  },
  historyItem: {
    borderBottom: '1px solid #27272a',
    paddingBottom: '12px'
  },
  itemMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '10px',
    color: APP_THEME.textMuted,
    marginBottom: '4px'
  },
  itemLabel: {
    color: APP_THEME.primary,
    fontWeight: '600'
  },
  itemText: {
    fontSize: '13px',
    lineHeight: '1.5',
    color: '#e4e4e7'
  },
  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '12px 0'
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px'
  },
  divider: {
    height: '1px',
    background: '#1f1f23',
    margin: '4px 0'
  },
  controlRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px'
  },
  toggleBtn: {
    padding: '6px 14px',
    borderRadius: '20px',
    border: 'none',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background 0.2s'
  }
};

export default App;
