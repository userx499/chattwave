import React, { useContext, useEffect, useState } from 'react';
import { ThemeContext } from '../ThemeContext';
import CreatePost from './CreatePost';
import ViewPost from './ViewPost';

export default function Home() {
  const { darkMode } = useContext(ThemeContext);
  const [showComposer, setShowComposer] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [latestPost, setLatestPost] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState('/default-avatar.jpg');

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    surface: darkMode ? '#1e293b' : '#ffffff',
    border: darkMode ? '#334155' : '#e5e7eb',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
    success: '#22c55e',
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const handlePostDone = (postData) => {
    setShowComposer(false);
    setLatestPost(postData);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handlePhotoChange = () => {
    const newUrl = prompt('Enter new profile photo URL:');
    if (newUrl) setProfilePhoto(newUrl);
  };

  return (
    <>
      <style>
        {`
          @keyframes slideFade {
            0% { opacity: 0; transform: translateY(-20px); }
            10% { opacity: 1; transform: translateY(0); }
            90% { opacity: 1; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(-10px); }
          }

          @keyframes fadeSlide {
            0% { opacity: 0; transform: translateY(10px); }
            100% { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>

      <div
        style={{
          minHeight: '100vh',
          background: palette.bg,
          color: palette.text,
          padding: '20px 20px 60px',
          boxSizing: 'border-box',
          position: 'relative',
        }}
      >
        {/* 🔁 Back/Post Button */}
        <button
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            zIndex: 100,
            padding: '10px 16px',
            background: palette.accent,
            color: '#fff',
            border: 'none',
            borderRadius: 10,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          }}
          onClick={() => {
            setShowComposer((prev) => !prev);
            setLatestPost(null);
          }}
        >
          {showComposer || latestPost ? 'Back' : 'Post'}
        </button>

        {/* ✅ Success Message */}
        {showSuccess && (
          <div
            style={{
              position: 'fixed',
              top: 20,
              right: 20,
              background: palette.success,
              color: '#fff',
              padding: '12px 18px',
              borderRadius: 12,
              fontWeight: 600,
              fontSize: 16,
              boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
              zIndex: 200,
              animation: 'slideFade 3s ease forwards',
            }}
          >
            ✅ Shared successfully
          </div>
        )}

        {/* 👤 Greeting */}
        {!showComposer && !latestPost && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 32,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                  cursor: 'pointer',
                }}
                onClick={handlePhotoChange}
                title="Click to change photo"
              >
                <img
                  src={profilePhoto}
                  alt="Profile"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>

              <div>
                <div
                  style={{
                    fontSize: 26,
                    fontWeight: 700,
                    background: 'linear-gradient(90deg, #0ea5a5, #22c55e)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    animation: 'fadeSlide 0.8s ease-out',
                  }}
                >
                  {getGreeting()}, Steven 👋
                </div>
                <div style={{ fontSize: 14, color: palette.text, opacity: 0.7 }}>
                  Online • steven
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 🧩 Composer / Viewer */}
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          {showComposer && (
            <CreatePost
              darkMode={darkMode}
              onDone={handlePostDone}
              onCancel={() => setShowComposer(false)}
              showSlogan={true}
            />
          )}

          {latestPost && (
            <ViewPost
              post={latestPost}
              darkMode={darkMode}
              onShareAgain={() => {
                setLatestPost(null);
                setShowComposer(true);
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}