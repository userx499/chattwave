import React, { useEffect, useState, useRef, useContext } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  query,
  getDocs,
  limit,
  startAfter,
  orderBy,
  updateDoc,
  doc,
  getDoc,
  arrayUnion
} from 'firebase/firestore';
import { ClipLoader } from 'react-spinners';
import { ThemeContext } from '../ThemeContext';
import { useNavigate } from 'react-router-dom';
 

const PAGE_SIZE = 10;

export default function Explore() {
  const { darkMode } = useContext(ThemeContext);

  // posts + pagination
  const [posts, setPosts] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef();

  // filters / UI
  const [selectedTag, setSelectedTag] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false);

  // kebab menu
  const [openMenuId, setOpenMenuId] = useState(null);

  // onboarding / user interests (optional)
  const [userInterests, setUserInterests] = useState([]);

  const currentUser = auth.currentUser;

  useEffect(() => {
    loadPosts();
    // fetch user interests once if signed in
    if (currentUser) fetchUserInterests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUserInterests = async () => {
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      const snap = await getDoc(userRef);
      const data = snap.data() || {};
      if (Array.isArray(data.exploreInterests)) setUserInterests(data.exploreInterests);
    } catch (err) {
      console.error('fetchUserInterests error', err);
    }
  };

  const loadPosts = async () => {
    setLoading(true);
    const baseQuery = query(
      collection(db, 'posts'),
      orderBy('timestamp', 'desc'),
      ...(lastDoc ? [startAfter(lastDoc)] : []),
      limit(PAGE_SIZE)
    );

    try {
      const snapshot = await getDocs(baseQuery);
      const results = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

      setPosts(prev => [...prev, ...results]);
      if (snapshot.docs.length < PAGE_SIZE) setHasMore(false);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
    } catch (err) {
      console.error('loadPosts error', err);
    } finally {
      setLoading(false);
    }
  };

  // infinite scroll
  useEffect(() => {
    if (!hasMore || loading) return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          loadPosts();
        }
      },
      { threshold: 1 }
    );
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  // filtering logic
  const filteredPosts = posts.filter(post => {
    const matchesTag = selectedTag ? post.tags?.includes(selectedTag) : true;
    const matchesType = selectedType === 'all' ? true : post.type === selectedType;
    const matchesSearch =
      post.title?.toLowerCase().includes(search.toLowerCase()) ||
      post.content?.toLowerCase().includes(search.toLowerCase());
    const matchesVerified = showVerifiedOnly ? post.verified === true : true;
    return matchesTag && matchesType && matchesSearch && matchesVerified;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === 'popular') return (b.likes || 0) - (a.likes || 0);
    const aTime = a.timestamp?.seconds ?? a.timestamp ?? 0;
    const bTime = b.timestamp?.seconds ?? b.timestamp ?? 0;
    return bTime - aTime;
  });

  // actions
  const handleLike = async (postId, currentLikes) => {
    try {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, { likes: (currentLikes || 0) + 1 });
      setPosts(prev => prev.map(p => (p.id === postId ? { ...p, likes: (p.likes || 0) + 1 } : p)));
    } catch (err) {
      console.error('handleLike error', err);
    }
  };

  const handleView = (postId) => {
    console.log('Viewing post:', postId);
    setOpenMenuId(null);
  };

  const handleSave = async (postId) => {
    try {
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, { savedPosts: arrayUnion(postId) });
      alert('Post saved!');
    } catch (err) {
      console.error('handleSave error', err);
      alert('Could not save post.');
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleShare = (post) => {
    const url = `https://yourapp.com/post/${post.id}`;
    try {
      navigator.clipboard.writeText(url);
      alert('Link copied!');
    } catch (err) {
      console.error('share error', err);
      alert('Could not copy link.');
    } finally {
      setOpenMenuId(null);
    }
  };

  const handleReport = (postId) => {
    console.log('Reported post:', postId);
    alert('Post reported.');
    setOpenMenuId(null);
  };

  return (
    <div style={{ ...pageStyle, background: darkMode ? '#0f172a' : '#f9fafb', color: darkMode ? '#e6edf3' : '#111827' }}>
      <h2 style={{ marginBottom: 16 }}>🔍 Explore</h2>

      <input
        type="text"
        placeholder="Search posts..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={inputStyle}
      />

      <div style={filterBarStyle}>
        <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} style={selectStyle}>
          <option value="all">All</option>
          <option value="photo">Photos</option>
          <option value="video">Videos</option>
          <option value="text">Text</option>
        </select>

        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={selectStyle}>
          <option value="recent">Recent</option>
          <option value="popular">Popular</option>
        </select>

        <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <input
            type="checkbox"
            checked={showVerifiedOnly}
            onChange={(e) => setShowVerifiedOnly(e.target.checked)}
          />
          Verified Only
        </label>
      </div>

      {userInterests.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <strong>Your Interests:</strong>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {userInterests.map((interest, i) => (
              <button
                key={i}
                onClick={() => setSelectedTag(interest)}
                style={{ ...pillStyle, background: selectedTag === interest ? '#0ea5a5' : pillStyle.background }}
              >
                {interest}
              </button>
            ))}
          </div>
        </div>
      )}

      {selectedTag && (
        <div style={{ marginBottom: 16 }}>
          <strong>Filtering by:</strong> <span style={pillStyle}>{selectedTag}</span>
          <button onClick={() => setSelectedTag('')} style={clearButtonStyle}>Clear</button>
        </div>
      )}

      {loading && posts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <ClipLoader color={darkMode ? '#e6edf3' : '#4a90e2'} size={40} />
        </div>
      ) : sortedPosts.length === 0 ? (
        <p>No posts found.</p>
      ) : (
        <div style={gridStyle}>
          {sortedPosts.map(post => (
            <div key={post.id} style={{ ...cardStyle, background: darkMode ? '#1e293b' : '#fff', position: 'relative' }}>
              <button
                onClick={() => setOpenMenuId(openMenuId === post.id ? null : post.id)}
                style={menuButtonStyle}
                aria-label="Open post menu"
              >
                ⋮
              </button>

              {openMenuId === post.id && (
                <div style={{ ...menuStyle, background: darkMode ? '#0b1220' : '#fff', color: darkMode ? '#e6edf3' : '#111827' }}>
                  <button onClick={() => handleView(post.id)} style={menuItemStyle}>🔍 View</button>
                  <button onClick={() => handleSave(post.id)} style={menuItemStyle}>💾 Save</button>
                  <button onClick={() => handleShare(post)} style={menuItemStyle}>🔗 Share</button>
                  <button onClick={() => handleReport(post.id)} style={menuItemStyle}>🚩 Report</button>
                </div>
              )}

              <h4 style={{ marginBottom: 6 }}>{post.title}</h4>
              <p style={{ fontSize: 14, minHeight: 48 }}>{post.content}</p>

              {post.tags && (
                <div style={tagStyle}>
                  {post.tags.map((tag, i) => (
                    <span
                      key={i}
                      style={pillStyle}
                      onClick={() => setSelectedTag(tag)}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div style={actionBarStyle}>
                <button onClick={() => handleLike(post.id, post.likes)} style={likeButtonStyle}>
                  👍 {post.likes || 0}
                </button>
                <button style={commentButtonStyle}>
                  💬 Comment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {hasMore && <div ref={observerRef} style={{ height: 1 }} />}
    </div>
  );
}

/* Styles */
const pageStyle = { padding: '24px', minHeight: '100vh' };
const inputStyle = {
  padding: '10px',
  width: '100%',
  maxWidth: '560px',
  marginBottom: '20px',
  borderRadius: '8px',
  border: '1px solid #ccc'
};
const filterBarStyle = {
  display: 'flex',
  gap: '12px',
  marginBottom: '20px',
  flexWrap: 'wrap',
  alignItems: 'center'
};
const selectStyle = {
  padding: '8px',
  borderRadius: '6px',
  border: '1px solid #ccc',
  background: '#fff',
  fontSize: '14px'
};
const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '20px'
};
const cardStyle = {
  padding: '16px',
  borderRadius: '10px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
  border: '1px solid #e5e7eb'
};
const tagStyle = {
  marginTop: 10,
  display: 'flex',
  gap: 6,
  flexWrap: 'wrap'
};
const pillStyle = {
  background: '#2563eb',
  color: '#fff',
  padding: '6px 10px',
  borderRadius: '999px',
  fontSize: '13px',
  cursor: 'pointer',
  border: 'none'
};
const clearButtonStyle = {
  marginLeft: 12,
  padding: '4px 8px',
  fontSize: '12px',
  background: '#ef4444',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};
const actionBarStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  marginTop: 12
};
const likeButtonStyle = {
  padding: '6px 10px',
  background: '#0ea5a5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};
const commentButtonStyle = {
  padding: '6px 10px',
  background: '#4f46e5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};

/* Kebab menu styles */
const menuButtonStyle = {
  position: 'absolute',
  top: 10,
  right: 10,
  background: 'transparent',
  border: 'none',
  fontSize: '20px',
  cursor: 'pointer',
  color: '#888'
};
const menuStyle = {
  position: 'absolute',
  top: 40,
  right: 10,
  border: '1px solid rgba(0,0,0,0.08)',
  borderRadius: 8,
  boxShadow: '0 8px 24px rgba(2,6,23,0.2)',
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column',
  minWidth: '140px',
  overflow: 'hidden'
};
const menuItemStyle = {
  padding: '10px 12px',
  background: 'transparent',
  border: 'none',
  textAlign: 'left',
  cursor: 'pointer'
};