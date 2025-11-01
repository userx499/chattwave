import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';

export default function VideoFeed() {
  const [videos, setVideos] = useState([]);

  useEffect(() => {
    const fetchVideos = async () => {
      const q = query(collection(db, 'videos'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setVideos(results);
    };

    fetchVideos();
  }, []);

  return (
    <div style={pageStyle}>
      <h2 style={titleStyle}>🎬 Video Feed</h2>

      {videos.length === 0 ? (
        <p style={{ color: '#888' }}>No videos uploaded yet.</p>
      ) : (
        <div style={gridStyle}>
          {videos.map(video => (
            <div key={video.id} style={cardStyle}>
              <video
                src={video.videoUrl}
                controls
                style={videoStyle}
              />
              <h4 style={videoTitle}>{video.title}</h4>
              <p style={captionStyle}>{video.caption}</p>
              <small style={metaStyle}>
                Uploaded by {video.author} on{' '}
                {new Date(video.timestamp.toDate()).toLocaleString()}
              </small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Styles
const pageStyle = {
  padding: '20px',
};

const titleStyle = {
  marginBottom: '20px',
  fontSize: '24px',
  fontWeight: '600',
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '20px',
};

const cardStyle = {
  background: '#fff',
  padding: '16px',
  borderRadius: '10px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
};

const videoStyle = {
  width: '100%',
  height: 'auto',
  borderRadius: '8px',
  marginBottom: '12px',
};

const videoTitle = {
  fontSize: '18px',
  marginBottom: '6px',
};

const captionStyle = {
  fontSize: '14px',
  marginBottom: '8px',
  color: '#444',
};

const metaStyle = {
  fontSize: '12px',
  color: '#666',
};