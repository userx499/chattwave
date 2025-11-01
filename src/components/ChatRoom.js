import React, { useEffect, useState, useRef } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function ChatRoom({ chatId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('timestamp'));
    const unsubscribe = onSnapshot(q, snapshot => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, [chatId]);

  useEffect(() => {
    const markAsRead = async () => {
      const chatRef = doc(db, 'chats', chatId);
      await updateDoc(chatRef, {
        [`lastRead.${auth.currentUser.uid}`]: serverTimestamp()
      });
    };
    markAsRead();
  }, [chatId]);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() && !file) return;

    let mediaUrl = null;
    let mediaType = null;

    if (file) {
      const storage = getStorage();
      const fileRef = ref(storage, `chatMedia/${auth.currentUser.uid}/${file.name}`);
      await uploadBytes(fileRef, file);
      mediaUrl = await getDownloadURL(fileRef);
      mediaType = file.type.startsWith('image') ? 'image' : 'video';
    }

    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      senderId: auth.currentUser.uid,
      text,
      mediaUrl,
      mediaType,
      replyTo: replyTo ? { id: replyTo.id, text: replyTo.text } : null,
      timestamp: serverTimestamp()
    });

    const chatRef = doc(db, 'chats', chatId);
    await updateDoc(chatRef, {
      lastMessage: text || 'Media',
      lastSender: auth.currentUser.uid,
      updatedAt: serverTimestamp()
    });

    setText('');
    setFile(null);
    setReplyTo(null);
  };

  return (
    <div>
      <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '10px' }}>
        {messages.map(msg => {
          const isMine = msg.senderId === auth.currentUser.uid;
          const time = msg.timestamp?.toDate?.().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          return (
            <div key={msg.id} style={{ textAlign: isMine ? 'right' : 'left', marginBottom: '8px' }}>
              <div style={{
                display: 'inline-block',
                padding: '10px',
                background: isMine ? '#4a90e2' : '#eee',
                color: isMine ? '#fff' : '#333',
                borderRadius: '10px',
                maxWidth: '70%',
              }}>
                {msg.replyTo && (
                  <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '4px' }}>
                    ↪ {msg.replyTo.text?.slice(0, 40)}...
                  </div>
                )}
                {msg.text && <div>{msg.text}</div>}
                {msg.mediaType === 'image' && (
                  <img src={msg.mediaUrl} alt="shared" style={{ maxWidth: '100%', borderRadius: '8px', marginTop: '8px' }} />
                )}
                {msg.mediaType === 'video' && (
                  <video controls style={{ maxWidth: '100%', borderRadius: '8px', marginTop: '8px' }}>
                    <source src={msg.mediaUrl} type="video/mp4" />
                  </video>
                )}
                <div style={{ fontSize: '0.75rem', marginTop: '4px', opacity: 0.7 }}>{time}</div>
                <button
                  onClick={() => setReplyTo(msg)}
                  style={{
                    fontSize: '0.7rem',
                    marginTop: '4px',
                    background: 'none',
                    border: 'none',
                    color: '#0ea5e9',
                    cursor: 'pointer'
                  }}
                >
                  Reply
                </button>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {replyTo && (
        <div style={{ fontSize: '0.75rem', opacity: 0.6, marginBottom: '6px' }}>
          Replying to: {replyTo.text?.slice(0, 40)}...
          <button onClick={() => setReplyTo(null)} style={{ marginLeft: 8 }}>Cancel</button>
        </div>
      )}

      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="Type a message 😊"
        style={{ width: '80%', padding: '8px', marginBottom: '8px' }}
      />

      <input
        type="file"
        accept="image/*,video/*"
        onChange={e => setFile(e.target.files[0])}
        style={{ marginBottom: '8px' }}
      />

      <button onClick={sendMessage} style={{ padding: '8px' }}>Send</button>
    </div>
  );
}