import React from 'react';

export default function AppSettingsPanel({ darkMode, setDarkMode }) {
  const panelStyle = {
    padding: 20,
    maxWidth: 600,
    margin: '0 auto',
    background: darkMode ? '#0f1724' : '#fff',
    color: darkMode ? '#e6eef8' : '#0f1724',
    borderRadius: 12,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  };

  const toggleStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  };

  return (
    <div style={panelStyle}>
      <h2 style={{ fontSize: 22, fontWeight: 700 }}>⚙️ App Settings</h2>

      <div style={toggleStyle}>
        <label style={{ fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={darkMode}
            onChange={(e) => setDarkMode(e.target.checked)}
            style={{ marginRight: 8 }}
          />
          Enable Dark Mode
        </label>
      </div>

      <div style={{ marginTop: 40, opacity: 0.6 }}>
        More settings coming soon...
      </div>
    </div>
  );
}