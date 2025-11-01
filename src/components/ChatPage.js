import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db, auth, storage } from '../firebase';
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
  arrayUnion
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function ChatPage() {
  const { uid } = useParams(); // target user
  const currentUid = auth.currentUser.uid;
  const [chatId, setChatId] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [targetStatus, setTargetStatus] = useState('offline');
  const [showStickers, setShowStickers] = useState(false);

  const stickerList = [
    'https://example.com/stickers/happy-bear.png',
    'https://example.com/stickers/sad-cat.png',
    'https://example.com/stickers/fire-dance.gif',
    'https://example.com/stickers/thumbs-up.png'
  ];

  // Find or create chat
  useEffect(() => {
    const findOrCreateChat = async () => {
      const q = query(collection(db, 'chats'), where('members', 'array-contains', currentUid));
      const snapshot = await getDocs(q);
      const existing = snapshot.docs.find(doc => doc.data().members.includes(uid));

      if (existing) {
        setChatId(existing.id);
      } else {
        const newRef = doc(collection(db, 'chats'));
        await setDoc(newRef, {
          members: [currentUid, uid],
          createdAt: serverTimestamp(),
          lastMessage: '',
          lastTimestamp: serverTimestamp()
        });
        setChatId(newRef.id);
      }
    };

    findOrCreateChat();
  }, [uid, currentUid]);

  // Load messages
  useEffect(() => {
    if (!chatId) return;
    const msgRef = collection(db, 'chats', chatId, 'messages');
    const q = query(msgRef);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(results);
    });
    return () => unsubscribe();
  }, [chatId]);

  // Mark messages as read
  useEffect(() => {
    if (!chatId || messages.length === 0) return;
    const unread = messages.filter(msg => !msg.readBy?.includes(currentUid));
    unread.forEach(async (msg) => {
      const ref = doc(db, 'chats', chatId, 'messages', msg.id);
      await updateDoc(ref, { readBy: arrayUnion(currentUid) });
    });
  }, [messages]);

  // Typing indicator subscription for remote user
  useEffect(() => {
    if (!chatId) return;
    const refTypingRemote = doc(db, 'chats', chatId, 'typing', uid);
    const unsubscribe = onSnapshot(refTypingRemote, (docSnap) => {
      setIsTyping(docSnap.exists() && docSnap.data().isTyping);
    });
    return () => unsubscribe();
  }, [chatId, uid]);

  const handleTyping = async (e) => {
    setText(e.target.value);
    if (!chatId) return;
    const typingRef = doc(db, 'chats', chatId, 'typing', currentUid);
    await setDoc(typingRef, {
      isTyping: true,
      timestamp: serverTimestamp()
    });

    clearTimeout(window.typingTimeout);
    window.typingTimeout = setTimeout(() => {
      deleteDoc(typingRef);
    }, 2000);
  };

  // Online status subscription for remote user
  useEffect(() => {
    const refStatus = doc(db, 'users', uid);
    const unsubscribe = onSnapshot(refStatus, (docSnap) => {
      setTargetStatus(docSnap.data()?.status || 'offline');
    });
    return () => unsubscribe();
  }, [uid]);

  // Send message (text or media)
  const sendMessage = async () => {
    if (!text.trim() && !mediaFile) return;
    if (!chatId) return;

    let mediaUrl = '';
    let mediaType = '';

    if (mediaFile) {
      const storageRef = ref(storage, `chatMedia/${chatId}/${Date.now()}_${mediaFile.name}`);
      await uploadBytes(storageRef, mediaFile);
      mediaUrl = await getDownloadURL(storageRef);
      mediaType = mediaFile.type.startsWith('video') ? 'video' : 'image';
    }

    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderUid: currentUid,
      text: text.trim() || '',
      mediaUrl,
      mediaType,
      timestamp: serverTimestamp(),
      readBy: [currentUid],
      reactions: {}
    });

    await addDoc(collection(db, 'notifications'), {
      recipientUid: uid,
      senderUid: currentUid,
      type: 'message',
      message: 'New message received',
      timestamp: serverTimestamp()
    });

    setText('');
    setMediaFile(null);

    // update chat metadata
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      lastMessage: text.trim() || (mediaFile ? 'Media' : ''),
      lastTimestamp: serverTimestamp()
    });
  };

  // Send sticker
  const sendSticker = async (url) => {
    if (!chatId) return;
    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderUid: currentUid,
      stickerUrl: url,
      type: 'sticker',
      timestamp: serverTimestamp(),
      readBy: [currentUid],
      reactions: {}
    });

    await addDoc(collection(db, 'notifications'), {
      recipientUid: uid,
      senderUid: currentUid,
      type: 'message',
      message: 'Sent you a sticker',
      timestamp: serverTimestamp()
    });

    // update chat metadata
    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      lastMessage: 'Sticker',
      lastTimestamp: serverTimestamp()
    });
  };

  // Toggle emoji reaction
  const toggleReaction = async (messageId, emoji) => {
    if (!chatId) return;
    const msgRef = doc(db, 'chats', chatId, 'messages', messageId);
    const msg = messages.find(m => m.id === messageId);
    const currentReactions = msg?.reactions || {};
    const users = currentReactions[emoji] || [];

    const hasReacted = users.includes(currentUid);
    const updatedUsers = hasReacted
      ? users.filter(u => u !== currentUid)
      : [...users, currentUid];

    const updatedReactions = {
      ...currentReactions,
      [emoji]: updatedUsers
    };

    await updateDoc(msgRef, { reactions: updatedReactions });
  };

  return (
    <div style={chatStyle}>
      <h2>💬 Chat</h2>
      <p style={{ fontSize: '14px', color: targetStatus === 'online' ? 'green' : '#888' }}>
        {targetStatus === 'online' ? '🟢 Online' : 'Last seen recently'}
      </p>

      <div style={messageList}>
        {messages.map(msg => (
          <div key={msg.id} style={{
            ...messageBubble,
            alignSelf: msg.senderUid === currentUid ? 'flex-end' : 'flex-start',
            background: msg.senderUid === currentUid ? '#0ea5a5' : '#eee',
            color: msg.senderUid === currentUid ? '#fff' : '#000'
          }}>
            {msg.text && <p style={{ margin: 0 }}>{msg.text}</p>}

            {msg.mediaUrl && msg.mediaType === 'image' && (
              <img src={msg.mediaUrl} alt="sent" style={{ maxWidth: '100%', borderRadius: '8px', marginTop: '6px' }} />
            )}
            {msg.mediaUrl && msg.mediaType === 'video' && (
              <video src={msg.mediaUrl} controls style={{ maxWidth: '100%', borderRadius: '8px', marginTop: '6px' }} />
            )}
            {msg.stickerUrl && (
              <img src={msg.stickerUrl} alt="sticker" style={{ maxWidth: '120px', borderRadius: '8px', marginTop: '6px' }} />
            )}

            {msg.reactions && (
              <div style={reactionDisplay}>
                {Object.entries(msg.reactions).map(([emoji, uids]) => (
                  <span key={emoji} style={{ marginRight: '8px', fontSize: '14px' }}>
                    {emoji} {uids.length}
                  </span>
                ))}
              </div>
            )}

            <div style={reactionRow}>
              {['❤️', '😂', '🔥', '👍', '😢'].map(emoji => (
                <button
                  key={emoji}
                  onClick={() => toggleReaction(msg.id, emoji)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '18px',
                    marginRight: '6px'
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>

            <small style={{ fontSize: '11px', opacity: 0.7 }}>
              {msg.readBy?.includes(uid) ? '✓✓ Read' : '✓ Sent'}
            </small>
          </div>
        ))}
      </div>

      {isTyping && <p style={{ fontStyle: 'italic', color: '#888' }}>Typing...</p>}

      <div style={{ marginBottom: 8 }}>
        <button onClick={() => setShowStickers(s => !s)} style={stickerToggle}>
          🧸 Stickers
        </button>
        {showStickers && (
          <div style={stickerPicker}>
            {stickerList.map((url, i) => (
              <img
                key={i}
                src={url}
                alt="sticker"
                onClick={() => sendSticker(url)}
                style={{ width: 60, height: 60, marginRight: 10, cursor: 'pointer' }}
              />
            ))}
          </div>
        )}
      </div>

      <div style={inputRow}>
        <input
          type="text"
          value={text}
          onChange={handleTyping}
          placeholder="Type a message..."
          style={inputStyle}
        />
        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => setMediaFile(e.target.files[0])}
          style={{ flex: 1 }}
        />
        <button onClick={sendMessage} style={sendButton}>Send</button>
      </div>
    </div>
  );
}

// Styles
const chatStyle = { padding: '20px', maxWidth: '720px', margin: '0 auto' };
const messageList = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  marginBottom: '20px',
  minHeight: '300px'
};
const messageBubble = {
  padding: '10px 14px',
  borderRadius: '16px',
  maxWidth: '70%',
  display: 'flex',
  flexDirection: 'column'
};
const inputRow = {
  display: 'flex',
  gap: '10px',
  alignItems: 'center'
};
const inputStyle = {
  flex: 2,
  padding: '10px',
  borderRadius: '6px',
  border: '1px solid #ccc'
};
const sendButton = {
  padding: '10px 16px',
  background: '#0ea5a5',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer'
};
const reactionRow = {
  marginTop: '6px',
  display: 'flex',
  gap: '4px'
};
const reactionDisplay = {
  marginTop: '6px',
  fontSize: '13px',
  color: '#555'
};
const stickerPicker = {
  display: 'flex',
  alignItems: 'center',
  marginTop: '8px',
  overflowX: 'auto'
};
const stickerToggle = {
  padding: '6px 10px',
  background: '#f3f4f6',
  border: '1px solid #e5e7eb',
  borderRadius: '6px',
  cursor: 'pointer'
};