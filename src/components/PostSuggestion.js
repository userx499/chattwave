import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function PostSuggestion({ darkMode }) {
  const navigate = useNavigate();

  const styles = {
    container: {
      margin: '24px 0',
      padding: '16px',
      background: darkMode ? '#1e293b' : '#f1f5f9',
      borderRadius: 12,
      boxShadow: darkMode ? 'none' : '0 1px 4px rgba(0,0,0,0.05)',
      textAlign: 'center',
    },
    heading: {
      fontSize: 18,
      fontWeight: 600,
      marginBottom: 12,
      color: darkMode ? '#e2e8f0' : '#1f2937',
    },
    button: {
      padding: '10px 16px',
      background: '#3b82f6',
      color: '#fff',
      border: 'none',
      borderRadius: 8,
      fontSize: 14,
      fontWeight: 500,
      cursor: 'pointer',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.heading}>✨ Inspired by something? Add your voice</div>
      <button style={styles.button} onClick={() => navigate('/create')}>
        ➕ Create Post
      </button>
    </div>
  );
}