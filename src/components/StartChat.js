import React, { useState } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';

export default function StartChat({ onChatCreated }) {
  const [email, setEmail] = useState('');

  const handleStartChat = async () => {
    if (!email.trim()) return;

    const userQuery = query(collection(db, 'users'), where('email', '==', email));
    const snapshot = await getDocs(userQuery);
    if (snapshot.empty) {
      alert('User not found');
      return;
    }

    const otherUser = snapshot.docs[0].id;
    const chatUsers = [auth.currentUser.uid, otherUser].sort();

    // Check if chat already exists
    const chatQuery = query(collection(db, 'chats'), where('users', '==', chatUsers));
    const existing = await getDocs(chatQuery);
    if (!existing.empty) {
      onChatCreated(existing.docs[0].id);
      return;
    }

    // Create new chat
    const newChat = await addDoc(collection(db, 'chats'), {
      users: chatUsers,
      updatedAt: new Date(),
      lastMessage: ''
    });

    onChatCreated(newChat.id);
  };

  return (
    <div>
      <h3>Start a New Chat</h3>
      <input
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="Enter user's email"
        style={{ padding: '8px', width: '80%' }}
      />
      <button onClick={handleStartChat} style={{ padding: '8px' }}>Start</button>
    </div>
  );
}