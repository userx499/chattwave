import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from 'firebase/firestore';

function LikeButton({ postId }) {
  const [liked, setLiked] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const checkLike = async () => {
      const postRef = doc(db, 'posts', postId);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const likes = postSnap.data().likes || [];
        setLiked(likes.includes(user.uid));
      }
    };
    checkLike();
  }, [postId, user.uid]);

  const toggleLike = async () => {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, {
      likes: liked ? arrayRemove(user.uid) : arrayUnion(user.uid),
    });
    setLiked(!liked);
  };

  return (
    <button onClick={toggleLike}>
      {liked ? '💖 Unlike' : '🤍 Like'}
    </button>
  );
}

export default LikeButton;