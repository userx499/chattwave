import React, { useEffect, useState, useRef, useContext } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  query,
  getDocs,
  limit,
  startAfter,
  orderBy,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { ThemeContext } from '../ThemeContext';

const PAGE_SIZE = 10;

export default function Discover() {
  const [users, setUsers] = useState([]);
  const [lastDoc, setLastDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [search, setSearch] = useState('');
  const [myInterests, setMyInterests] = useState([]);
  const [selectedInterest, setSelectedInterest] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [showVerifiedOnly, setShowVerifiedOnly] = useState(false);

  const user = auth.currentUser;
  const navigate = useNavigate();
  const { darkMode } = useContext(ThemeContext);
  const observerRef = useRef();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    const baseQuery = query(
      collection(db, 'users'),
      orderBy('username'),
      ...(lastDoc ? [startAfter(lastDoc)] : []),
      limit(PAGE_SIZE)
    );

    const snapshot = await getDocs(baseQuery);
    const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const me = results.find(u => u.uid === user.uid);
    if (me) setMyInterests(me.interests || []);

    const others = results.filter(u => u.uid !== user.uid);
    setUsers(prev => [...prev, ...others]);

    if (snapshot.docs.length < PAGE_SIZE) setHasMore(false);
    setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
    setLoading(false);
  };

  useEffect(() => {
    if (!hasMore || loading) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          loadUsers();
        }
      },
      { threshold: 1 }
    );

    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [hasMore, loading]);

  const getSharedInterests = (otherInterests) => {
    return myInterests.filter(i => otherInterests?.includes(i));
  };

  const startChat = (targetUid) => {
    navigate(`/chat/${targetUid}`);
  };

  const sendFriendRequest = async (targetUid) => {
    await addDoc(collection(db, 'friends'), {
      requesterUid: user.uid,
      recipientUid: targetUid,
      status: 'pending',
      timestamp: serverTimestamp()
    });
  };

  const filtered = users.filter(u => {
    const matchesSearch = u.username.toLowerCase().includes(search.toLowerCase());
    const matchesInterest = selectedInterest ? u.interests?.includes(selectedInterest) : true;
    const matchesLocation = selectedLocation ? u.location === selectedLocation : true;
    const matchesVerified = showVerifiedOnly ? u.verified === true : true;
    return matchesSearch && matchesInterest && matchesLocation && matchesVerified;
  });

  return (
    <div style={{ ...pageStyle, background: darkMode ? '#0f172a' : '#f9fafb', color: darkMode ? '#e6edf3' : '#111827' }}>
      <h2>🌐 Discover Friends</h2>

      <input
        type="text"
        placeholder="Search by name or interest..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={inputStyle}
      />

      <div style={filterBarStyle}>
        <select value={selectedInterest} onChange={(e) => setSelectedInterest(e.target.value)} style={selectStyle}>
          <option value="">All Interests</option>
          <option value="AI">AI</option>
          <option value="Photography">Photography</option>
          <option value="Gaming">Gaming</option>
          <option value="Music">Music</option>
        </select>

        <select value={selectedLocation} onChange={(e) => setSelectedLocation(e.target.value)} style={selectStyle}>
          <option value="">All Locations</option>
          <option value="Lusaka">Lusaka</option>
          <option value="Kitwe">Kitwe</option>
          <option value="Ndola">Ndola</option>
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

      <div style={gridStyle}>
        {filtered.map(u => {
          const shared = getSharedInterests(u.interests);
          return (
            <div key={u.uid} style={{ ...cardStyle, background: darkMode ? '#1e293b' : '#fff' }}>
              <img src={u.avatarUrl || 'https://via.placeholder.com/80'} alt="Avatar" style={avatarStyle} />
              <h4>{u.username}</h4>
              <p>{u.bio}</p>
              <small>{u.location || 'Location unknown'}</small>
              {shared.length > 0 && (
                <p style={sharedStyle}>Shared interests: {shared.join(', ')}</p>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                <button onClick={() => startChat(u.uid)} style={buttonStyle}>
                  💬 Message
                </button>
                <button onClick={() => sendFriendRequest(u.uid)} style={friendButtonStyle}>
                  ➕ Add Friend
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {hasMore && <div ref={observerRef} style={{ height: 1 }} />}
    </div>
  );
}

// Styles
const pageStyle = { padding: '24px', minHeight: '100vh' };
const inputStyle = {
  padding: '10px',
  width: '100%',
  maxWidth: '400px',
  marginBottom: '20px',
  borderRadius: '6px',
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
  gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
  gap: '20px'
};
const cardStyle = {
  padding: '16px',
  borderRadius: '10px',
  boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
  textAlign: 'center'
};
const avatarStyle = {
  width: '80px',
  height: '80px',
  borderRadius: '50%',
  objectFit: 'cover',
  marginBottom: '10px'
};
const sharedStyle = {
  fontSize: '13px',
  color: '#0ea5a5',
  margin: '8px 0'
};
const buttonStyle = {
  padding: '8px 12px',
  background: '#0ea5a5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};
const friendButtonStyle = {
  padding: '8px 12px',
  background: '#4f46e5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};