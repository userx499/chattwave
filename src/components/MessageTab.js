import React from 'react';
import { Link } from 'react-router-dom';

export default function MessageTab({ theme = 'light', messages = [], currentUserId, isTyping = false }) {
  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

  return (
    <div style={styles.viewport}>
      <div style={styles.shell}>
        <header style={styles.header}>
          <h1 style={styles.title}>Messages</h1>
          <Link to="/new-message" style={styles.newMessageBtn}>New Message</Link>
        </header>

        <main style={styles.main}>
          {messages.length === 0 ? (
            <div style={styles.empty}>
              <p style={styles.emptyText}>No messages yet. Start a conversation!</p>
            </div>
          ) : (
            <ul style={styles.list}>
              {messages.map(msg => {
                const isOwn = msg.senderId === currentUserId;
                return (
                  <li key={msg.id} style={{
                    ...styles.item,
                    alignSelf: isOwn ? 'flex-end' : 'flex-start',
                    background: isOwn ? styles.ownBg : styles.otherBg
                  }}>
                    <div style={styles.meta}>
                      <span style={styles.sender}>{isOwn ? 'You' : msg.senderName}</span>
                      <span style={styles.timestamp}>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    {msg.text && <div style={styles.text}>{msg.text}</div>}
                    {msg.mediaUrl && <MediaPreview url={msg.mediaUrl} caption={msg.mediaCaption} isDark={isDark} />}
                    {msg.voiceUrl && <VoiceReply audioUrl={msg.voiceUrl} isDark={isDark} />}
                  </li>
                );
              })}
              {isTyping && <TypingIndicator isDark={isDark} />}
            </ul>
          )}
        </main>
      </div>
    </div>
  );
}

function TypingIndicator({ isDark }) {
  const dotColor = isDark ? '#9ca3af' : '#6b7280';
  return (
    <div style={{
      display: 'flex',
      gap: 6,
      padding: '8px 14px',
      borderRadius: 12,
      background: isDark ? '#1f2937' : '#e5e7eb',
      alignSelf: 'flex-start',
      marginTop: 4
    }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          backgroundColor: dotColor,
          animation: `blink 1.4s infinite ${i * 0.2}s`
        }} />
      ))}
      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; }
          40% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function MediaPreview({ url, caption, isDark }) {
  return (
    <div style={{ marginTop: 8 }}>
      <img
        src={url}
        alt={caption || 'Media'}
        style={{
          maxWidth: '100%',
          borderRadius: 10,
          boxShadow: isDark ? '0 0 12px rgba(0,0,0,0.4)' : '0 0 8px rgba(0,0,0,0.1)'
        }}
      />
      {caption && (
        <div style={{
          marginTop: 4,
          fontSize: 13,
          color: isDark ? '#d1d5db' : '#374151'
        }}>
          {caption}
        </div>
      )}
    </div>
  );
}

function VoiceReply({ audioUrl, isDark }) {
  return (
    <audio controls style={{
      width: '100%',
      marginTop: 8,
      backgroundColor: isDark ? '#1f2937' : '#f3f4f6',
      borderRadius: 8,
      padding: 4
    }}>
      <source src={audioUrl} type="audio/mpeg" />
      Your browser does not support audio playback.
    </audio>
  );
}

function getStyles(isDark) {
  const bg = isDark ? '#0b111d' : '#f9fbfc';
  const shell = isDark ? '#111827' : '#ffffff';
  const text = isDark ? '#e5edf5' : '#1f2937';
  const subText = isDark ? '#9ca3af' : '#6b7280';
  const ownBg = isDark ? '#1e3a8a' : '#dbeafe';
  const otherBg = isDark ? '#374151' : '#e5e7eb';

  return {
    viewport: {
      width: '100vw',
      height: '100vh',
      backgroundColor: bg,
      color: text,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      boxSizing: 'border-box',
      padding: 20
    },
    shell: {
      width: '100%',
      maxWidth: 800,
      height: '100%',
      backgroundColor: shell,
      borderRadius: 12,
      padding: 24,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: isDark ? '0 0 40px rgba(0,0,0,0.5)' : '0 0 20px rgba(0,0,0,0.05)'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20
    },
    title: {
      fontSize: 24,
      fontWeight: 800,
      margin: 0,
      color: text
    },
    newMessageBtn: {
      padding: '8px 14px',
      backgroundColor: isDark ? '#2563eb' : '#3b82f6',
      color: '#fff',
      borderRadius: 8,
      textDecoration: 'none',
      fontWeight: 700
    },
    main: {
      flex: 1,
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    },
    empty: {
      textAlign: 'center',
      marginTop: 40
    },
    emptyText: {
      color: subText,
      fontSize: 15
    },
    list: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    },
    item: {
      maxWidth: '70%',
      padding: '12px 16px',
      borderRadius: 12,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    },
    meta: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 12,
      color: subText
    },
    sender: {
      fontWeight: 600
    },
    timestamp: {
      fontStyle: 'italic'
    },
    text: {
      fontSize: 15,
      lineHeight: 1.4,
      color: text
    },
    ownBg,
    otherBg
  };
}