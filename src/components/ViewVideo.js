// src/components/ViewVideo.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import ViewPost from './ViewPost';

export default function ViewVideo({ darkMode }) {
  const { videoId } = useParams();
  const [videoPost, setVideoPost] = useState(null);

  useEffect(() => {
    const fetchVideo = async () => {
      const ref = doc(db, 'videos', videoId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setVideoPost({ id: snap.id, ...snap.data() });
      }
    };
    fetchVideo();
  }, [videoId]);

  if (!videoPost) return <div style={{ padding: 20 }}>Loading video...</div>;

  return (
    <ViewPost post={videoPost} darkMode={darkMode} />
  );
}