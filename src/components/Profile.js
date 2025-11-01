import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
} from 'firebase/firestore';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [visibility, setVisibility] = useState({});
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState([]);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      const ref = doc(db, 'profiles', user.uid);
      const snapshot = await getDoc(ref);
      if (snapshot.exists()) {
        const data = snapshot.data();
        setProfile(data);
        setVisibility(data.visibility || {});
      }
      setLoading(false);
    };

    const fetchUserPosts = async () => {
      if (!user) return;
      const q = query(collection(db, 'posts'), where('uid', '==', user.uid));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPosts(data);
    };

    fetchProfile();
    fetchUserPosts();
  }, [user]);

  const toggleVisibility = async (field) => {
    const newVisibility = {
      ...visibility,
      [field]: !visibility[field],
    };
    setVisibility(newVisibility);
    await updateDoc(doc(db, 'profiles', user.uid), {
      visibility: newVisibility,
    });
  };

  const deletePost = async (postId) => {
    const confirm = window.confirm('Are you sure you want to delete this post?');
    if (!confirm) return;

    try {
      await deleteDoc(doc(db, 'posts', postId));
      setPosts(prev => prev.filter(post => post.id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post.');
    }
  };

  if (loading) {
    return <p style={{ textAlign: 'center', padding: '40px' }}>Loading profile...</p>;
  }

  if (!profile) {
    return (
      <div style={cardStyle}>
        <h2>No profile found</h2>
        <p>You haven’t set up your profile yet.</p>
        <button onClick={() => window.location.href = '/profile-setup'} style={buttonStyle}>
          Create Profile
        </button>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <img
        src={profile.avatar || 'https://via.placeholder.com/100'}
        alt="Avatar"
        style={avatarStyle}
      />
      <h2>{profile.name || 'Unnamed User'}</h2>

      {renderField('bio', profile.bio)}
      {renderField('email', user.email)}
      {renderField('skills', profile.skills?.join(', '))}
      {renderField('interests', profile.interests?.join(', '))}
      {renderField('goals', profile.goals?.join(', '))}
      {renderField('joined', profile.timestamp?.toDate?.().toDateString())}

      <button onClick={() => window.location.href = '/profile-edit'} style={buttonStyle}>
        Edit Profile
      </button>

      <h3 style={{ marginTop: '40px', marginBottom: '20px' }}>Your Posts</h3>
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        posts.map(post => (
          <div key={post.id} style={postCardStyle}>
            <div style={postHeader}>
              <h4 style={postTitleStyle}>{post.title}</h4>
              <span style={timestampStyle}>
                {post.timestamp?.toDate?.().toLocaleString() || '—'}
              </span>
            </div>

            <p>{post.content}</p>

            {post.images?.map((img, i) => (
              <div key={i}>
                <img src={img.url} alt={`Post ${i}`} style={postImageStyle} />
                {img.caption && <p style={captionStyle}>{img.caption}</p>}
              </div>
            ))}

            {post.videoUrl && (
              <video src={post.videoUrl} controls style={videoStyle} />
            )}

            <div style={actionRow}>
              <button style={editButtonStyle} onClick={() => alert('Edit coming soon')}>
                ✏️ Edit
              </button>
              <button style={deleteButtonStyle} onClick={() => deletePost(post.id)}>
                🗑️ Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  function renderField(field, value) {
    if (!value) return null;
    return (
      <div style={fieldStyle}>
        <strong>{field.charAt(0).toUpperCase() + field.slice(1)}:</strong> {value}
        <label style={toggleStyle}>
          <input
            type="checkbox"
            checked={visibility[field] || false}
            onChange={() => toggleVisibility(field)}
          />
          Show Publicly
        </label>
      </div>
    );
  }
}

// Styles
const cardStyle = {
  maxWidth: '700px',
  margin: '40px auto',
  padding: '30px',
  borderRadius: '12px',
  background: '#fff',
  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  textAlign: 'center',
};

const avatarStyle = {
  width: '100px',
  height: '100px',
  borderRadius: '50%',
  objectFit: 'cover',
  marginBottom: '20px',
};

const buttonStyle = {
  padding: '10px 20px',
  backgroundColor: '#4CAF50',
  color: '#fff',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
  marginTop: '20px',
};

const fieldStyle = {
  marginBottom: '12px',
  textAlign: 'left',
};

const toggleStyle = {
  float: 'right',
  fontSize: '14px',
  color: '#666',
};

const postCardStyle = {
  background: '#f9fafb',
  padding: '16px',
  borderRadius: '10px',
  marginBottom: '20px',
  textAlign: 'left',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
};

const postHeader = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '8px',
};

const postTitleStyle = {
  fontSize: '16px',
  fontWeight: '600',
  marginBottom: '8px',
};

const timestampStyle = {
  fontSize: '12px',
  color: '#6b7280',
};

const postImageStyle = {
  width: '100%',
  borderRadius: '8px',
  marginBottom: '8px',
};

const captionStyle = {
  fontSize: '13px',
  color: '#6b7280',
  marginBottom: '12px',
};

const videoStyle = {
  width: '100%',
  borderRadius: '8px',
  marginBottom: '12px',
};

const actionRow = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  marginTop: '12px',
};

const editButtonStyle = {
  padding: '6px 12px',
  backgroundColor: '#3b82f6',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
};

const deleteButtonStyle = {
  padding: '6px 12px',
  backgroundColor: '#ef4444',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '14px',
};