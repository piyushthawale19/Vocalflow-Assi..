import React from 'react';

function StatusIndicator({ isRecording }) {
  return (
    <div style={styles.container}>
      <div style={{
        ...styles.dot,
        background: isRecording ? '#ef4444' : '#52525b',
        boxShadow: isRecording ? '0 0 20px rgba(239, 68, 68, 0.4)' : 'none',
        transform: isRecording ? 'scale(1.2)' : 'scale(1)'
      }} />
      <span style={{
        ...styles.label,
        color: isRecording ? '#ef4444' : '#a1a1aa'
      }}>
        {isRecording ? 'LIVE' : 'IDLE'}
      </span>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px'
  },
  dot: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  },
  label: {
    fontSize: '11px',
    letterSpacing: '0.2em',
    fontWeight: '800'
  }
};

export default StatusIndicator;
