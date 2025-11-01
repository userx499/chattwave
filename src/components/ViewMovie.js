import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';

export default function ViewMovie({ darkMode }) {
  const { movieId } = useParams();
  const [movie, setMovie] = useState(null);
  const [replies, setReplies] = useState([]);
  const [visibleReplies, setVisibleReplies] = useState([]);
  const videoRef = useRef(null);

  useEffect(() => {
    const fetchMovie = async () => {
      const snap = await getDoc(doc(db, 'movies', movieId));
      if (snap.exists()) setMovie({ id: snap.id, ...snap.data() });
    };

    const fetchReplies = async () => {
      const q = query(collection(db, 'movieReplies'), where('movieId', '==', movieId));
      const snap = await getDocs(q);
      const list = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setReplies(list);
    };

    fetchMovie();
    fetchReplies();
  }, [movieId]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const currentTime = Math.floor(video.currentTime);
      const matched = replies.filter((r) => Math.floor(r.timestamp) === currentTime);
      setVisibleReplies(matched);

      const progress = video.currentTime / video.duration;
      localStorage.setItem(`progress-${movieId}`, progress.toFixed(3));
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [replies, movieId]);

  const palette = {
    bg: darkMode ? '#000' : '#fff',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
  };

  if (!movie) return <div style={{ padding: 40, color: palette.text }}>Loading movie...</div>;

  return (
    <div style={{ background: palette.bg, minHeight: '100vh', padding: 20, color: palette.text }}>
      <h2 style={{ marginBottom: 16 }}>{movie.title}</h2>
      <video
        ref={videoRef}
        src={movie.videoUrl}
        controls
        autoPlay
        style={{ width: '100%', maxHeight: '80vh', borderRadius: 12 }}
      />

      {visibleReplies.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3>🔊 Reactions to this scene:</h3>
          {visibleReplies.map((reply) => (
            <div key={reply.id} style={{ marginBottom: 12 }}>
              <audio src={reply.audioUrl} controls />
              <div style={{ fontSize: 12, color: palette.accent }}>Tone: {reply.tone}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}