import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import {
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  startAfter,
} from 'firebase/firestore';
import { ClipLoader } from 'react-spinners';

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const navigate = useNavigate();
  const observer = useRef();

  const fetchPosts = async (initial = false) => {
    const postQuery = query(
      collection(db, 'posts'),
      orderBy('timestamp', 'desc'),
      ...(lastDoc && !initial ? [startAfter(lastDoc)] : []),
      limit(5)
    );

    const snapshot = await getDocs(postQuery);
    const newPosts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    if (initial) {
      setPosts(newPosts);
    } else {
      setPosts(prev => [...prev, ...newPosts]);
    }

    if (snapshot.docs.length < 5) {
      setHasMore(false);
    }

    setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
    setLoading(false);
    setLoadingMore(false);
  };

  useEffect(() => {
    fetchPosts(true);
  }, []);

  const lastPostRef = useCallback(
    node => {
      if (loadingMore || loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting) {
          setLoadingMore(true);
          fetchPosts();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loadingMore, loading, hasMore]
  );

  return (
    <div>
      {/* Tab Navigation */}
      <div style={tabBarStyle}>
        <button style={tabStyle} onClick={() => navigate('/feed')}>🏠 Home</button>
        <button style={tabStyle} onClick={() => navigate('/videos')}>🎥 Video</button>
        <button style={tabStyle} onClick={() => navigate('/explore')}>🔍 Explore</button>
        <button style={tabStyle} onClick={() => navigate('/messages')}>💬 Messages</button>
      </div>

      <h2 style={headerStyle}>Feed</h2>

      {posts.map((post, index) => {
        const isLast = index === posts.length - 1;
        return (
          <div
            key={post.id}
            ref={isLast ? lastPostRef : null}
            style={postStyle}
          >
            <h4>{post.title}</h4>
            <p>{post.content}</p>
          </div>
        );
      })}

      {(loading || loadingMore) && (
        <div style={{ textAlign: 'center', padding: '20px' }}>
          <ClipLoader color="#4a90e2" size={30} />
        </div>
      )}

      {!hasMore && !loading && (
        <p style={{ textAlign: 'center', color: '#888', marginTop: '20px' }}>
          You’ve reached the end of the feed.
        </p>
      )}
    </div>
  );
}

// Styles
const tabBarStyle = {
  display: 'flex',
  justifyContent: 'space-around',
  padding: '10px 0',
  borderBottom: '1px solid #ddd',
  marginBottom: '20px',
  backgroundColor: '#f9f9f9',
};

const tabStyle = {
  background: 'none',
  border: 'none',
  fontSize: '16px',
  fontWeight: '600',
  cursor: 'pointer',
  color: '#4CAF50',
};

const headerStyle = {
  marginBottom: '20px',
  fontSize: '24px',
  color: '#333',
  textAlign: 'center',
};

const postStyle = {
  borderBottom: '1px solid #ccc',
  padding: '10px 0',
  margin: '0 20px',
};