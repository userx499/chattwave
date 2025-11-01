import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function LiveNowGrid() {
  const [streams, setStreams] = useState([]);

  useEffect(() => {
    const fetchLive = async () => {
      const q = query(collection(db, 'livestreams'), where('status', '==', 'live'));
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStreams(results);
    };
    fetchLive();
  }, []);

  return (
    <div style={{ marginBottom: '30px' }}>
      <h3>🔴 Live Now</h3>
      {streams.length === 0 ? <p>No live streams currently.</p> : (
        <div style={gridStyle}>
          {streams.map(stream => (
            <div key={stream.id} style={cardStyle}>
              <img src={stream.thumbnail || 'https://via.placeholder.com/300x180'} alt="Thumbnail" style={thumbStyle} />
              <h4>{stream.title}</h4>
              <p>👥 {stream.viewerCount} watching</p>
              <a href={stream.streamUrl} target="_blank" rel="noreferrer" style={linkStyle}>Watch</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '16px',
};

const cardStyle = {
  background: '#fff',
  padding: '12px',
  borderRadius: '8px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
};

const thumbStyle = {
  width: '100%',
  height: '140px',
  objectFit: 'cover',
  borderRadius: '6px',
  marginBottom: '8px',
};

const linkStyle = {
  display: 'inline-block',
  marginTop: '8px',
  color: '#0ea5a5',
  fontWeight: '600',
};