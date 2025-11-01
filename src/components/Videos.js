import React, { useState } from 'react';
import VideoFeed from './VideoFeed';
import LiveStream from './LiveStream';
import Movies from './Movies'; // new component

export default function Videos({ darkMode }) {
  const [activeTab, setActiveTab] = useState('feed');

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    surface: darkMode ? '#1e293b' : '#ffffff',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    border: darkMode ? '#334155' : '#e5e7eb',
  };

  const tabBarStyle = {
    display: 'flex',
    gap: 12,
    marginBottom: 20,
    background: palette.surface,
    padding: 8,
    borderRadius: 12,
    boxShadow: darkMode
      ? '0 2px 6px rgba(0,0,0,0.4)'
      : '0 2px 6px rgba(0,0,0,0.06)',
  };

  const tabButton = (active) => ({
    padding: '10px 20px',
    background: active ? palette.accent : palette.border,
    color: active ? '#fff' : palette.text,
    borderRadius: 8,
    fontWeight: 600,
    border: 'none',
    cursor: 'pointer',
    transition: 'background 0.3s ease, color 0.3s ease',
  });

  return (
    <div style={{ padding: 20, background: palette.bg, minHeight: '100vh' }}>
      <div style={tabBarStyle}>
        <button
          onClick={() => setActiveTab('feed')}
          style={tabButton(activeTab === 'feed')}
        >
          📺 Feed
        </button>
        <button
          onClick={() => setActiveTab('live')}
          style={tabButton(activeTab === 'live')}
        >
          🔴 Live
        </button>
        <button
          onClick={() => setActiveTab('movies')}
          style={tabButton(activeTab === 'movies')}
        >
          🎬 Movies
        </button>
      </div>

      {activeTab === 'feed' && <VideoFeed darkMode={darkMode} />}
      {activeTab === 'live' && <LiveStream darkMode={darkMode} />}
      {activeTab === 'movies' && <Movies darkMode={darkMode} />}
    </div>
  );
}