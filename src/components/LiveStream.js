import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LiveStream({ darkMode }) {
  const navigate = useNavigate();

  const palette = {
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    bg: darkMode ? '#0b1120' : '#f9fafb',
  };

  const buttonStyle = {
    padding: '10px 20px',
    background: palette.accent,
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    marginBottom: 20,
  };

  return (
    <div style={{ padding: 20, background: palette.bg, minHeight: '100vh' }}>
      <button
        style={buttonStyle}
        onClick={() => navigate('/create-stream')}
      >
        🎥 Go Live
      </button>

      {/* Your livestream content goes here */}
      <div style={{ color: palette.text }}>
        <h2>Live Stream Viewer</h2>
        <p>Watch livestreams or start your own broadcast.</p>
      </div>
    </div>
  );
}