import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function StreamScheduler() {
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const user = auth.currentUser;

  const handleSchedule = async (e) => {
    e.preventDefault();
    if (!title || !startTime || !streamUrl) return alert('Fill all fields');

    try {
      await addDoc(collection(db, 'livestreams'), {
        title,
        startTime: new Date(startTime),
        streamUrl,
        thumbnail,
        status: 'upcoming',
        viewerCount: 0,
        hostUid: user.uid,
        createdAt: serverTimestamp(),
      });
      alert('Stream scheduled!');
      setTitle('');
      setStartTime('');
      setStreamUrl('');
      setThumbnail('');
    } catch (err) {
      alert('Error scheduling stream: ' + err.message);
    }
  };

  return (
    <form onSubmit={handleSchedule} style={{ marginBottom: '30px' }}>
      <h3>📅 Schedule a Livestream</h3>
      <input type="text" placeholder="Stream Title" value={title} onChange={(e) => setTitle(e.target.value)} style={inputStyle} />
      <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} style={inputStyle} />
      <input type="text" placeholder="Stream URL (YouTube, etc.)" value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)} style={inputStyle} />
      <input type="text" placeholder="Thumbnail URL (optional)" value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} style={inputStyle} />
      <button type="submit" style={buttonStyle}>Schedule</button>
    </form>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  padding: '10px',
  marginBottom: '10px',
  borderRadius: '6px',
  border: '1px solid #ccc',
};

const buttonStyle = {
  padding: '10px 20px',
  background: '#0ea5a5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  fontWeight: '600',
  cursor: 'pointer',
};