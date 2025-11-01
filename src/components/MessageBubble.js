import React, { useContext } from 'react';
import { format } from 'date-fns';
import { ThemeContext } from '../ThemeContext';
import { ToneContext } from '../ToneContext';
import { motion } from 'framer-motion';
import AudioPlayer from 'react-h5-audio-player';
import 'react-h5-audio-player/lib/styles.css';

export default function MessageBubble({ message, index, currentUserId, onReact, onReply, isGroup }) {
  const isMine = message.senderId === currentUserId;
  const time = message.timestamp?.toDate?.() || new Date();
  const formatted = format(time, 'HH:mm');
  const { theme } = useContext(ThemeContext);
  const { tone } = useContext(ToneContext);
  const isDark = theme === 'dark';

  const bubbleShape = tone === 'Poetic' ? 20 : tone === 'Bold' ? 0 : 12;
  const fontWeight = tone === 'Bold' ? 700 : tone === 'Poetic' ? 400 : 500;
  const spacing = tone === 'Poetic' ? '18px' : tone === 'Bold' ? '10px' : '14px';
  const animationDelay = index * 0.05;

  const waveformColor = {
    chipmunk: '#f59e0b',
    robot: '#7c3aed',
    echo: '#0ea5e9',
    none: '#6b7280'
  }[message.effect || 'none'];

  function getBubbleColor(uid) {
    const palette = ['#fef3c7', '#d1fae5', '#e0f2fe', '#ede9fe', '#fce7f3'];
    const index = uid?.charCodeAt(0) % palette.length;
    return palette[index];
  }

  function getSenderColor(uid) {
    const colors = ['#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];
    const index = uid?.charCodeAt(0) % colors.length;
    return colors[index];
  }

  function getInitials(name) {
    return name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  }

  const bubbleStyle = {
    padding: spacing,
    borderRadius: bubbleShape,
    fontWeight,
    maxWidth: '70%',
    backgroundColor: isMine
      ? isDark ? '#2563eb' : '#3b82f6'
      : getBubbleColor(message.senderId),
    color: isMine
      ? '#fff'
      : isDark ? '#e2e8f0' : '#1f2937',
    wordBreak: 'break-word'
  };

  return (
    <motion.div
      className="message-bubble"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24, delay: animationDelay }}
    >
      {/* Avatar + Name (group only, incoming) */}
      {!isMine && isGroup && (
        <div className="sender-meta">
          {message.senderAvatar ? (
            <motion.img
              className="sender-avatar"
              src={message.senderAvatar}
              alt={message.senderName}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            />
          ) : (
            <div
              className="sender-avatar"
              style={{
                backgroundColor: getSenderColor(message.senderId),
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: 13
              }}
            >
              {getInitials(message.senderName)}
            </div>
          )}
          <span style={{ fontSize: 13, fontWeight: 600 }}>{message.senderName}</span>
        </div>
      )}

      <div style={bubbleStyle}>
        {/* Reply preview */}
        {message.replyTo && (
          <div style={{ fontSize: 13, opacity: 0.6, marginBottom: 6 }}>
            ↪ {message.replyTo.text?.slice(0, 40)}...
          </div>
        )}

        {/* Text */}
        {message.text && <div>{message.text}</div>}

        {/* Voice playback */}
        {message.voiceUrl && (
          <div style={{ marginTop: 8 }}>
            <AudioPlayer
              src={message.voiceUrl}
              layout="horizontal"
              style={{
                background: isDark ? '#1e293b' : '#f3f4f6',
                borderRadius: 8,
                borderLeft: `4px solid ${waveformColor}`,
                marginTop: 4
              }}
            />
            {message.effect && (
              <div style={{ fontSize: 13, marginTop: 4, opacity: 0.7 }}>
                Effect: {message.effect}
              </div>
            )}
          </div>
        )}

        {/* Media */}
        {message.mediaUrl && (
          <div style={{ marginTop: 8 }}>
            {message.mediaType === 'image' ? (
              <img
                src={message.mediaUrl}
                alt={message.mediaCaption || 'Media'}
                style={{
                  maxWidth: '100%',
                  borderRadius: 10,
                  boxShadow: isDark ? '0 0 12px rgba(0,0,0,0.4)' : '0 0 8px rgba(0,0,0,0.1)'
                }}
              />
            ) : (
              <video controls style={{ maxWidth: '100%', borderRadius: 10 }}>
                <source src={message.mediaUrl} type="video/mp4" />
              </video>
            )}
            {message.mediaCaption && (
              <div style={{ marginTop: 4, fontSize: 13, opacity: 0.7 }}>
                {message.mediaCaption}
              </div>
            )}
          </div>
        )}

        {/* Inline emoji reactions */}
        {message.reactions?.length > 0 && (
          <div className="reaction-row">
            {message.reactions.map((icon, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                style={{ fontSize: 18 }}
              >
                {icon}
              </motion.span>
            ))}
          </div>
        )}

        {/* Reaction buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 6, opacity: 0.8 }}>
          {['💬', '❤️', '🔥', '🤔'].map(icon => (
            <motion.button
              whileTap={{ scale: 1.2 }}
              whileHover={{ scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              key={icon}
              onClick={() => onReact(message.id, icon)}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: 18,
                opacity: message.reactions?.includes(icon) ? 1 : 0.5
              }}
            >
              {icon}
            </motion.button>
          ))}
        </div>

        {/* Reply button */}
        <button
          onClick={() => onReply(message)}
          style={{
            fontSize: 12,
            marginTop: 6,
            background: 'none',
            border: 'none',
            color: '#0ea5e9',
            cursor: 'pointer'
          }}
        >
          Reply
        </button>

        {/* Timestamp */}
        <div style={{ fontSize: '0.75rem', marginTop: 6, opacity: 0.6, textAlign: 'right' }}>
          {formatted}
        </div>
      </div>
    </motion.div>
  );
}