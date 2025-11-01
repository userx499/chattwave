import React, { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  arrayUnion,
} from 'firebase/firestore';
import { db } from '../firebase';
import { getAuth } from 'firebase/auth';

export default function ShareModal({ post, onClose }) {
  const [mode, setMode] = useState(null); // 'feed' or 'friend'
  const [caption, setCaption] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [friends, setFriends] = useState([]);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const auth = getAuth();
  const user = auth.currentUser;

  useEffect(() => {
    if (mode === 'friend') fetchRecentFriends();
  }, [mode]);

  const fetchRecentFriends = async () => {
    const q = query(
      collection(db, 'messages'),
      where('senderId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );
    const snap = await getDocs(q);
    const friendIds = [...new Set(snap.docs.map(doc => doc.data().recipientId))];
    const friendData = await Promise.all(friendIds.map(async (fid) => {
      const ref = doc(db, 'users', fid);
      const data = (await getDocs(ref)).data();
      return { uid: fid, ...data };
    }));
    setFriends(friendData);
  };

  const handleShareToFeed = async () => {
    const sharedPost = {
      uid: user.uid,
      content: caption || `Shared: ${post.content}`,
      emoji: post.emoji,
      images: post.images || [],
      videoUrl: post.videoUrl || '',
      originalId: post.id,
      timestamp: serverTimestamp(),
      engagedBy: [user.uid],
      visibility: post.visibility === 'private' ? 'private' : 'public',
    };
    if (scheduledAt) {
      sharedPost.scheduledAt = new Date(scheduledAt);
      sharedPost.status = 'scheduled';
    }
    await updateDoc(doc(db, 'posts', post.id), {
      engagedBy: arrayUnion(user.uid),
    });
    await addDoc(collection(db, 'posts'), sharedPost);
    onClose();
  };

  const handleShareToFriend = async () => {
    if (!selectedFriend) return;
    const conversationId = [user.uid, selectedFriend.uid].sort().join('_');
    const message = {
      senderId: user.uid,
      recipientId: selectedFriend.uid,
      type: 'sharedPost',
      postId: post.id,
      message: caption,
      timestamp: serverTimestamp(),
    };
    if (scheduledAt) {
      message.scheduledAt = new Date(scheduledAt);
      message.status = 'scheduled';
    }
    await updateDoc(doc(db, 'posts', post.id), {
      engagedBy: arrayUnion(user.uid),
    });
    await addDoc(collection(db, 'messages', conversationId, 'messages'), message);
    onClose();
  };

  return (
    <div style={{ padding: 20, background: '#fff', borderRadius: 12, maxWidth: 500, margin: '0 auto' }}>
      <h3 style={{ fontSize: 20, fontWeight: 700 }}>Share Post</h3>

      {!mode && (
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <button onClick={() => setMode('feed')} style={buttonStyle}>📝 Share to Feed</button>
          <button onClick={() => setMode('friend')} style={buttonStyle}>📨 Share to Friend</button>
        </div>
      )}

      {mode && (
        <>
          <textarea
            placeholder="Add a caption or message..."
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            style={{ width: '100%', padding: 10, marginTop: 20, borderRadius: 8, border: '1px solid #e6eef8' }}
          />

          <label style={{ marginTop: 16, display: 'block', fontWeight: 600 }}>
            Schedule for later:
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              style={{ marginLeft: 8, padding: 6, borderRadius: 6, border: '1px solid #ccc' }}
            />
          </label>

          {mode === 'friend' && (
            <>
              <h4 style={{ marginTop: 20, fontWeight: 700 }}>Suggested Friends</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
                {friends.map(friend => (
                  <button
                    key={friend.uid}
                    onClick={() => setSelectedFriend(friend)}
                    style={{
                      padding: 8,
                      borderRadius: 8,
                      background: selectedFriend?.uid === friend.uid ? '#0ea5a5' : '#f1f5f9',
                      color: selectedFriend?.uid === friend.uid ? '#fff' : '#0f1724',
                      fontWeight: 600,
                    }}
                  >
                    {friend.displayName || friend.uid}
                  </button>
                ))}
              </div>
            </>
          )}

          <button
            onClick={mode === 'feed' ? handleShareToFeed : handleShareToFriend}
            style={{ marginTop: 20, ...buttonStyle }}
          >
            🔁 Confirm Share
          </button>
        </>
      )}

      <button onClick={onClose} style={{ marginTop: 20, ...cancelStyle }}>Cancel</button>
    </div>
  );
}

const buttonStyle = {
  padding: '10px 16px',
  background: '#0ea5a5',
  color: '#fff',
  border: 'none',
  borderRadius: 10,
  fontWeight: 700,
  cursor: 'pointer',
};

const cancelStyle = {
  padding: '8px 14px',
  background: 'transparent',
  border: '1px solid rgba(15,23,36,0.06)',
  borderRadius: 8,
  fontWeight: 600,
  cursor: 'pointer',
};