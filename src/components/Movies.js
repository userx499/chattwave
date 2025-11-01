import React, { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { useNavigate } from 'react-router-dom';

export default function Movies({ darkMode }) {
  const [movies, setMovies] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMovies = async () => {
      const snap = await getDocs(collection(db, 'movies'));
      const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMovies(list);
    };
    fetchMovies();
  }, []);

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    card: darkMode ? '#1e293b' : '#ffffff',
    border: darkMode ? '#334155' : '#e5e7eb',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
  };

  return (
    <div style={{ padding: 20, background: palette.bg, minHeight: '100vh', color: palette.text }}>
      <h2 style={{ marginBottom: 20 }}>🎬 Movie Library</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
        {movies.map((movie) => {
          const progress = parseFloat(localStorage.getItem(`progress-${movie.id}`)) || 0;

          return (
            <div
              key={movie.id}
              onClick={() => navigate(`/movie/${movie.id}`)}
              style={{
                background: palette.card,
                borderRadius: 12,
                overflow: 'hidden',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                position: 'relative',
                transition: 'transform 0.2s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              <img
                src={movie.thumbnailUrl}
                alt={movie.title}
                style={{ width: '100%', height: 240, objectFit: 'cover' }}
              />
              <div style={{ padding: 12, fontWeight: 600, fontSize: 14 }}>{movie.title}</div>
              {progress > 0 && (
                <div
                  style={{
                    height: 4,
                    background: palette.accent,
                    width: `${progress * 100}%`,
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}