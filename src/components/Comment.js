// src/components/Comment.js
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function Comment({ comment }) {
  const [author, setAuthor] = useState(null);

  useEffect(() => {
    const fetchAuthor = async () => {
      const docRef = doc(db, 'users', comment.authorId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setAuthor(docSnap.data());
      }
    };
    fetchAuthor();
  }, [comment.authorId]);

  return (
    <div style={{ marginBottom: '10px' }}>
      {author && (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src={author.photoURL} alt="Profile" width="30" style={{ borderRadius: '50%' }} />
          <strong style={{ marginLeft: '8px' }}>{author.name}</strong>
        </div>
      )}
      <p>{comment.text}</p>
    </div>
  );
}