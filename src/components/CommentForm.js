import React, { useState } from 'react';
import { db } from '../firebase'; // ✅ Corrected path
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth } from '../firebase';

export default function CommentForm({ postId }) {
  const [text, setText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      await addDoc(collection(db, 'posts', postId, 'comments'), {
        text,
        authorId: auth.currentUser.uid,
        timestamp: serverTimestamp(),
      });
      setText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '10px' }}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a comment..."
        rows={2}
      />
      <button type="submit">Post Comment</button>
    </form>
  );
}