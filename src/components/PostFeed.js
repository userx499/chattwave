import React, { useEffect, useState, useRef } from 'react';
import {
  collection,
  query,
  orderBy,
  limit,
  startAfter,
  getDocs,
  doc,
  updateDoc,
  arrayUnion,
  getFirestore,
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import ViewPost from './ViewPost'; // Reuse your styled post layout
import { db } from '../firebase'; // Adjust path to your Firebase config

export default function PostFeed({ darkMode }) {
  const [posts, setPosts] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const loaderRef = useRef();
  const auth = getAuth();
  const currentUser = auth.currentUser;

  const fetchPosts = async () => {
    if (loading || !hasMore) return;
    setLoading(true);

    let q = query(collection(db, 'posts'), orderBy('timestamp', 'desc'), limit(25));
    if (lastDoc) q = query(q, startAfter(lastDoc));

    const snap = await getDocs(q);
    const newPosts = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setPosts(prev => [...prev, ...newPosts]);
    setLastDoc(snap.docs[snap.docs.length - 1]);
    setHasMore(snap.docs.length === 25);
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) fetchPosts();
    }, { threshold: 1 });

    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [loaderRef.current]);

  const isOld = (timestamp) => {
    const daysOld = (Date.now() - timestamp.toMillis()) / (1000 * 60 * 60 * 24);
    return daysOld > 7;
  };

  const isEngaged = (post) =>
    post.engagedBy?.includes(currentUser?.uid) || false;

  const handleReact = async (postId, emoji) => {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      reactions: { [currentUser.uid]: emoji },
      engagedBy: arrayUnion(currentUser.uid),
    });
  };

  const handleShare = async (post) => {
    await updateDoc(doc(db, 'posts', post.id), {
      engagedBy: arrayUnion(currentUser.uid),
    });

    await addDoc(collection(db, 'posts'), {
      uid: currentUser.uid,
      content: `Shared: ${post.content}`,
      emoji: post.emoji,
      images: post.images || [],
      videoUrl: post.videoUrl || '',
      timestamp: new Date(),
      tag: post.tag || 'shared',
      engagedBy: [currentUser.uid],
    });
  };

  const visiblePosts = posts.filter(
    (post) => !isOld(post.timestamp) || isEngaged(post)
  );

  return (
    <div style={{ marginTop: 40 }}>
      {visiblePosts.map(post => (
        <div key={post.id} style={{ marginBottom: 32 }}>
          <ViewPost
            post={post}
            darkMode={darkMode}
            onReact={(emoji) => handleReact(post.id, emoji)}
            onShare={() => handleShare(post)}
          />
        </div>
      ))}

      <div ref={loaderRef} style={{ height: 40 }} />

      {loading && (
        <div style={{ textAlign: 'center', padding: 20 }}>
          <div className="spinner" />
          <style>
            {`
              .spinner {
                width: 32px;
                height: 32px;
                border: 4px solid #ccc;
                border-top-color: ${darkMode ? '#0ea5a5' : '#22c55e'};
                border-radius: 50%;
                animation: spin 0.8s linear infinite;
                margin: 0 auto;
              }
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
}