// src/components/Post.js
import React, { useEffect, useState } from 'react';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import LikeButton from './LikeButton';
import CommentForm from './CommentForm';
import CommentList from './CommentList';

export default function Post({ post }) {
  const [author, setAuthor] = useState(null);

  useEffect(() => {
    const fetchAuthor = async () => {
      const docRef = doc(db, 'users', post.authorId);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setAuthor(docSnap.data());
      }
    };
    fetchAuthor();
  }, [post.authorId]);

  return (
    <div style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '20px' }}>
      {author && (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src={author.photoURL} alt="Profile" width="40" style={{ borderRadius: '50%' }} />
          <strong style={{ marginLeft: '10px' }}>{author.name}</strong>
        </div>
      )}
      <p>{post.text}</p>
      {post.imageURL && <img src={post.imageURL} alt="Post" width="100%" />}
      <LikeButton postId={post.id} />
      <CommentForm postId={post.id} />
      <CommentList postId={post.id} />
    </div>
  );
}