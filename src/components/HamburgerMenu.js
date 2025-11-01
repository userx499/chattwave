import React from 'react';

export default function HamburgerMenu({ onSelect }) {
  const menuStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: 240,
    height: '100%',
    background: '#ffffff',
    boxShadow: '2px 0 8px rgba(0,0,0,0.1)',
    padding: 20,
    zIndex: 300,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  };

  const buttonStyle = {
    padding: '10px 14px',
    background: '#f1f5f9',
    color: '#0f1724',
    border: 'none',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: 16,
  };

  return (
    <div style={menuStyle}>
      <h3 style={{ marginBottom: 12, fontSize: 18 }}>☰ Menu</h3>

      <button style={buttonStyle} onClick={() => onSelect('settings')}>
        ⚙️ Profile Settings
      </button>

      <button style={buttonStyle} onClick={() => onSelect('app')}>
        🛠️ App Settings
      </button>

      <button style={buttonStyle} onClick={() => onSelect('posts')}>
        📝 Post Management
      </button>

      <button style={buttonStyle} onClick={() => onSelect('close')}>
        ❌ Close Menu
      </button>
    </div>
  );
}