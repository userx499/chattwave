import React, { useEffect, useState } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export default function ChatList({ onSelectChat }) {
  const [chats, setChats] = useState([]);

  useEffect(() => {
    const fetchChats = async () => {
      const q = query(collection(db, 'chats'), where('users', 'array-contains', auth.currentUser.uid));
      const snapshot = await getDocs(q);
      const results = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(results);
    };
    fetchChats();
  }, []);

  return (
    <div>
      <h3>Your Chats</h3>
      {chats.map(chat => {
        const otherUser = chat.users.find(u => u !== auth.currentUser.uid);
        return (
          <div
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            style={{
              padding: '10px',
              borderBottom: '1px solid #ccc',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'space-between'
            }}
          >
            <span>Chat with {otherUser}</span>
            {chat.lastSender !== auth.currentUser.uid && <span style={{ color: 'red' }}>●</span>}
          </div>
        );
      })}
    </div>
  );
}