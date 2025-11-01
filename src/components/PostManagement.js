import React, { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { getAuth } from 'firebase/auth';

export default function PostManagement() {
  const [view, setView] = useState('scheduled'); // 'scheduled' or 'all'
  const [posts, setPosts] = useState([]);
  const auth = getAuth();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) return;
    const fetchPosts = async () => {
      const q = query(
        collection(db, 'posts'),
        where('uid', '==', user.uid),
        orderBy('timestamp', 'desc')
      );
      const snap = await getDocs(q);
      const all = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(all);
    };
    fetchPosts();
  }, [user]);

  const handleDelete = async (postId) => {
    await deleteDoc(doc(db, 'posts', postId));
    setPosts(prev => prev.filter(p => p.id !== postId));
    alert('❌ Post deleted');
  };

  const handleReschedule = async (postId) => {
    const newTime = prompt('Enter new date/time (YYYY-MM-DD HH:MM):');
    if (!newTime) return;
    const iso = new Date(newTime);
    await updateDoc(doc(db, 'posts', postId), {
      scheduledAt: iso,
    });
    alert('⏳ Post rescheduled');
  };

  const scheduledPosts = posts.filter(p => p.status === 'scheduled');
  const publishedPosts = posts.filter(p => p.status !== 'scheduled');

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ fontSize: 22, fontWeight: 700 }}>📝 Post Management</h2>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <button onClick={() => setView('scheduled')} style={tabStyle(view === 'scheduled')}>🕒 Scheduled</button>
        <button onClick={() => setView('all')} style={tabStyle(view === 'all')}>📚 All Posts</button>
      </div>

      {view === 'scheduled' && (
        <div>
          {scheduledPosts.length === 0 && <p>No scheduled posts.</p>}
          {scheduledPosts.map(post => (
            <div key={post.id} style={cardStyle}>
              <strong>{post.content}</strong>
              <div>Scheduled for: {new Date(post.scheduledAt.seconds * 1000).toLocaleString()}</div>
              <button onClick={() => handleReschedule(post.id)}>🔁 Reschedule</button>
              <button onClick={() => handleDelete(post.id)}>❌ Cancel</button>
            </div>
          ))}
        </div>
      )}

      {view === 'all' && (
        <div>
          {publishedPosts.length === 0 && <p>No posts yet.</p>}
          {publishedPosts.map(post => (
            <div key={post.id} style={cardStyle}>
              <strong>{post.content}</strong>
              <div>Posted: {new Date(post.timestamp.seconds * 1000).toLocaleString()}</div>
              <button onClick={() => handleDelete(post.id)}>🗑️ Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const tabStyle = (active) => ({
  padding: '8px 14px',
  background: active ? '#0ea5a5' : '#f1f5f9',
  color: active ? '#fff' : '#0f1724',
  borderRadius: 8,
  fontWeight: 600,
  cursor: 'pointer',
});

const cardStyle = {
  background: '#fff',
  padding: 12,
  marginBottom: 12,
  borderRadius: 10,
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
};