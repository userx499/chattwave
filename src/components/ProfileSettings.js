import React, { useState, useEffect } from 'react';

export default function ProfileSettings({ darkMode = false }) {
  const [makePhotoPublic, setMakePhotoPublic] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('makePhotoPublic');
    if (saved !== null) setMakePhotoPublic(saved === 'true');
  }, []);

  const handleToggle = () => {
    const newValue = !makePhotoPublic;
    setMakePhotoPublic(newValue);
    localStorage.setItem('makePhotoPublic', newValue);
  };

  const wrapperStyle = {
    maxWidth: 600,
    margin: '0 auto',
    padding: 20,
    background: darkMode ? '#071428' : '#fff',
    color: darkMode ? '#e6eef8' : '#0f1724',
    borderRadius: 12,
    boxShadow: darkMode
      ? '0 6px 18px rgba(0,0,0,0.6)'
      : '0 2px 8px rgba(0,0,0,0.06)',
  };

  const labelStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid rgba(0,0,0,0.1)',
  };

  return (
    <div style={wrapperStyle}>
      <h2 style={{ marginBottom: 16 }}>Profile Settings</h2>

      <div style={labelStyle}>
        <span>Make profile photo updates public</span>
        <input
          type="checkbox"
          checked={makePhotoPublic}
          onChange={handleToggle}
        />
      </div>
    </div>
  );
}