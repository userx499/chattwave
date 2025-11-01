import React, { useEffect, useState } from 'react';
import { fetchUserPosts } from '../utils/fetchUserPosts'; // or inline the logic
import { auth } from '../firebase';

export default function ProfilePosts() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const loadPosts = async () => {
      const data = await fetchUserPosts();
      setPosts(data);
    };
    loadPosts();
  }, []);

  const styles = {
    container: { padding: 20 },
    card: {
      background: '#fff',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
    },
    title: { fontSize: 18, fontWeight: 600, marginBottom: 8 },
    content: { fontSize: 15, marginBottom: 12 },
    image: { width: '100%', borderRadius: 8, marginBottom: 8 },
    video: { width: '100%', borderRadius: 8, marginBottom: 8 },
    caption: { fontSize: 13, color: '#6b7280' },
  };

  return (
    <div style={styles.container}>
      <h2>Your Posts</h2>
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        posts.map(post => (
          <div key={post.id} style={styles.card}>
            <div style={styles.title}>{post.title}</div>
            <div style={styles.content}>{post.content}</div>

            {post.images?.map((img, i) => (
              <div key={i}>
                <img src={img.url} alt={`Post ${i}`} style={styles.image} />
                {img.caption && <div style={styles.caption}>{img.caption}</div>}
              </div>
            ))}

            {post.videoUrl && (
              <video src={post.videoUrl} controls style={styles.video} />
            )}
          </div>
        ))
      )}
    </div>
  );
}