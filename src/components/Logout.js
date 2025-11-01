import React from 'react';

export default function Logout({ darkMode }) {
  const handleLogout = () => {
    // your logout logic here
    console.log('Logging out...');
  };

  return (
    <button
      onClick={handleLogout}
      style={{
        padding: '6px 10px',
        borderRadius: 8,
        border: '1px solid rgba(0,0,0,0.08)',
        background: darkMode ? '#0b1220' : '#f3f4f6',
        color: darkMode ? '#e6edf3' : '#111827',
        fontWeight: 500,
        cursor: 'pointer',
      }}
    >
      🚪 Logout
    </button>
  );
}