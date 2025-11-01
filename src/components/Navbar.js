import React, { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeContext } from '../ThemeContext';
import { auth } from '../firebase';

export default function Navbar() {
  const { darkMode } = useContext(ThemeContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;

  const baseLinkStyle = {
    textDecoration: 'none',
    whiteSpace: 'nowrap',
    padding: '6px 10px',
    borderRadius: 6,
    display: 'inline-block',
    fontWeight: 500,
  };

  const getLinkStyle = (path) => ({
    ...baseLinkStyle,
    color: darkMode ? '#e2e8f0' : '#111827',
    backgroundColor: currentPath === path ? (darkMode ? '#334155' : '#e5e7eb') : 'transparent',
    fontWeight: currentPath === path ? 600 : 500,
  });

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/');
    setMenuOpen(false);
  };

  const menuItemStyle = {
    padding: '10px 14px',
    borderRadius: 8,
    background: 'transparent',
    color: darkMode ? '#e2e8f0' : '#111827',
    fontWeight: 500,
    textAlign: 'left',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'background 0.2s ease',
  };

  return (
    <nav
      style={{
        width: '100%',
        padding: '12px 16px',
        boxSizing: 'border-box',
        background: darkMode ? '#0f172a' : '#ffffff',
        color: darkMode ? '#e2e8f0' : '#111827',
        borderBottom: `1px solid ${darkMode ? '#1e293b' : '#e5e7eb'}`,
        position: 'relative',
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: 960,
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: Navigation tabs */}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/feed" style={getLinkStyle('/feed')}>🏠 Home</Link>
          <Link to="/explore" style={getLinkStyle('/explore')}>🔍 Explore</Link>
          <Link to="/videos" style={getLinkStyle('/videos')}>🎥 Video</Link>
          <Link to="/messages" style={getLinkStyle('/messages')}>💬 Messages</Link>
          <Link to="/notifications" style={getLinkStyle('/notifications')}>🔔 Notifications</Link>
          <Link to="/discover" style={getLinkStyle('/discover')}>🌐 Discover</Link>
        </div>

        {/* Right: Hamburger menu */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: 24,
              color: darkMode ? '#e2e8f0' : '#111827',
              cursor: 'pointer',
            }}
          >
            ☰
          </button>

          {menuOpen && (
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                minWidth: 220,
                background: darkMode ? '#1e293b' : '#ffffff',
                border: `1px solid ${darkMode ? '#334155' : '#e5e7eb'}`,
                borderRadius: 12,
                padding: 14,
                boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                animation: 'fadeSlide 0.3s ease-out',
                zIndex: 200,
              }}
            >
              <style>
                {`
                  @keyframes fadeSlide {
                    0% { opacity: 0; transform: translateY(-10px); }
                    100% { opacity: 1; transform: translateY(0); }
                  }
                  .menu-item:hover {
                    background-color: ${darkMode ? '#334155' : '#f3f4f6'};
                  }
                `}
              </style>

              <Link to="/profile" onClick={() => setMenuOpen(false)} className="menu-item" style={menuItemStyle}>
                👤 Profile Settings
              </Link>

              <Link to="/app-settings" onClick={() => setMenuOpen(false)} className="menu-item" style={menuItemStyle}>
                🛠️ App Settings
              </Link>

              <Link to="/post-management" onClick={() => setMenuOpen(false)} className="menu-item" style={menuItemStyle}>
                📝 Post Management
              </Link>

              <button onClick={handleLogout} className="menu-item" style={menuItemStyle}>
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}