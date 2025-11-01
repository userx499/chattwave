import React, { useState, useEffect, useCallback } from 'react';
import { db, auth } from '../firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  orderBy,
} from 'firebase/firestore';
import VoiceReplyInput from './VoiceReplyInput';
import VoiceReplyPlayer from './VoiceReplyPlayer';

export default function ViewPost({ post, darkMode, onShareAgain }) {
  const [comment, setComment] = useState('');
  const [commentsList, setCommentsList] = useState([]);
  const [repliesMap, setRepliesMap] = useState({}); // { commentId: { parentId: [replies...] } }
  const [sortNewest, setSortNewest] = useState(true);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [commentCount, setCommentCount] = useState(0);
  const [shareCount, setShareCount] = useState(0);
  const [replyText, setReplyText] = useState({}); // keyed by commentId or replyId

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    cardBg: darkMode ? '#071428' : '#ffffff',
    surface: darkMode ? '#1e293b' : '#f3f4f6',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
    border: darkMode ? '#334155' : '#e5e7eb',
  };

  const toneAccent = {
    original: '#0ea5a5',
    robot: '#16a34a',
    chipmunk: '#ec4899',
    deep: '#1e293b',
  };

  const wrapperStyle = {
    padding: 20,
    background: palette.cardBg,
    borderRadius: 12,
    boxShadow: darkMode
      ? '0 6px 18px rgba(0,0,0,0.6)'
      : '0 2px 8px rgba(0,0,0,0.06)',
    color: palette.text,
    width: '100%',
    maxWidth: 760,
    margin: '0 auto',
    boxSizing: 'border-box',
    transition: 'background 0.4s ease, color 0.4s ease',
  };

  const buttonStyle = {
    padding: '8px 12px',
    background: palette.accent,
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'transform 0.14s cubic-bezier(.2,.9,.2,1), background 0.2s ease',
  };

  const inputStyle = {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    border: `1px solid ${palette.border}`,
    background: palette.surface,
    color: palette.text,
    fontSize: 14,
    transition: 'background 0.3s ease, color 0.3s ease',
  };

  const animateTap = (e) => {
    e.currentTarget.style.transform = 'scale(0.96)';
    setTimeout(() => {
      e.currentTarget.style.transform = 'scale(1)';
    }, 140);
  };

  const fetchEngagement = useCallback(async () => {
    const uid = auth.currentUser?.uid;

    // likes
    const likesSnap = await getDocs(collection(db, 'posts', post.id, 'likes'));
    setLikeCount(likesSnap.size);
    setLiked(likesSnap.docs.some((d) => d.id === uid));

    // comments
    const commentsQuery = query(
      collection(db, 'comments'),
      where('postId', '==', post.id),
      orderBy('timestamp', sortNewest ? 'desc' : 'asc')
    );
    const commentsSnap = await getDocs(commentsQuery);
    const comments = commentsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setCommentsList(comments);
    setCommentCount(comments.length);

    // shares
    const sharesSnap = await getDocs(
      query(collection(db, 'shares'), where('postId', '==', post.id))
    );
    setShareCount(sharesSnap.size);

    // replies grouped by parentReplyId
    const replies = {}; // { commentId: { parentId: [reply, ...] } }
    for (const c of comments) {
      const repliesQuery = query(
        collection(db, 'comments', c.id, 'replies'),
        orderBy('timestamp')
      );
      const repliesSnap = await getDocs(repliesQuery);
      const allReplies = repliesSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

      const threadMap = {}; // parentId -> [replies]
      allReplies.forEach((r) => {
        const parent = r.parentReplyId || 'root';
        if (!threadMap[parent]) threadMap[parent] = [];
        threadMap[parent].push(r);
      });

      replies[c.id] = threadMap;
    }
    setRepliesMap(replies);
  }, [post.id, sortNewest]);

  useEffect(() => {
    fetchEngagement();
  }, [fetchEngagement]);

  const handleSendComment = async () => {
    const user = auth.currentUser;
    if (!user || !comment.trim()) return;

    await addDoc(collection(db, 'comments'), {
      postId: post.id,
      uid: user.uid,
      displayName: user.displayName || 'Anonymous',
      photoURL: user.photoURL || null,
      content: comment.trim(),
      timestamp: serverTimestamp(),
    });

    setComment('');
    await fetchEngagement();
  };

  const handleSendReply = async ({ commentId, parentReplyId = null, content, audioURL = null, tone = 'original' }) => {
    const user = auth.currentUser;
    if (!user) return;
    const payload = {
      postId: post.id,
      parentId: commentId,
      parentReplyId: parentReplyId || null,
      uid: user.uid,
      displayName: user.displayName || 'Anonymous',
      photoURL: user.photoURL || null,
      content: content?.trim() || null,
      audioURL: audioURL || null,
      tone,
      type: audioURL ? 'audio' : 'text',
      timestamp: serverTimestamp(),
    };

    await addDoc(collection(db, 'comments', commentId, 'replies'), payload);
    setReplyText((prev) => ({ ...prev, [parentReplyId || commentId]: '' }));
    await fetchEngagement();
  };

  const toggleLike = async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;

    const likeRef = doc(db, 'posts', post.id, 'likes', uid);
    if (liked) {
      await deleteDoc(likeRef);
    } else {
      await setDoc(likeRef, { timestamp: serverTimestamp() });
    }
    await fetchEngagement();
  };

  const handleShare = async () => {
    const user = auth.currentUser;
    if (user) {
      await addDoc(collection(db, 'shares'), {
        postId: post.id,
        uid: user.uid,
        timestamp: serverTimestamp(),
      });
      await fetchEngagement();
    }
    if (typeof onShareAgain === 'function') onShareAgain();
  };

  // recursive renderer for threaded replies with visual depth indicators
  const renderReplyThread = (commentId, parentId = 'root', depth = 0) => {
    const thread = repliesMap[commentId]?.[parentId] || [];
    return thread.map((r) => (
      <div
        key={r.id}
        style={{
          marginLeft: depth * 20,
          borderLeft: `3px solid ${toneAccent[r.tone || 'original']}`,
          paddingLeft: 12,
          marginBottom: 12,
          background: depth === 1 ? (darkMode ? '#07162a' : '#fbfdfe') : depth === 2 ? (darkMode ? '#071724' : '#f7f8fa') : 'transparent',
          borderRadius: 8,
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
        }}
      >
        {r.photoURL ? (
          <img src={r.photoURL} alt="" style={{ width: 34, height: 34, borderRadius: '50%' }} />
        ) : (
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#cbd5e1' }} />
        )}

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: palette.text }}>{r.displayName}</div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>{r.timestamp?.toDate?.().toLocaleString?.()}</div>
          </div>

          <div style={{ marginTop: 8 }}>
            {r.type === 'audio' ? (
              <VoiceReplyPlayer audioURL={r.audioURL} tone={r.tone || 'original'} />
            ) : (
              <div style={{ fontSize: 14, color: palette.text }}>{r.content}</div>
            )}
          </div>

          <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              type="text"
              placeholder="Reply to this reply..."
              value={replyText[r.id] || ''}
              onChange={(e) => setReplyText((p) => ({ ...p, [r.id]: e.target.value }))}
              style={{ ...inputStyle, maxWidth: 420 }}
            />
            <button
              style={{ ...buttonStyle, padding: '6px 10px' }}
              onMouseDown={animateTap}
              onClick={async () => {
                const txt = replyText[r.id];
                if (!txt?.trim()) return;
                await handleSendReply({ commentId, parentReplyId: r.id, content: txt });
              }}
            >
              Reply
            </button>

            <VoiceReplyInput
              commentId={commentId}
              postId={post.id}
              parentReplyId={r.id}
              user={auth.currentUser}
              onSend={async ({ audioURL, tone }) => {
                await handleSendReply({ commentId, parentReplyId: r.id, audioURL, tone });
              }}
            />
          </div>

          {/* recursive children */}
          <div style={{ marginTop: 10 }}>{renderReplyThread(commentId, r.id, depth + 1)}</div>
        </div>
      </div>
    ));
  };

  return (
    <div style={wrapperStyle}>
      <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
        {post.emoji} {post.tag || 'Shared Post'}
      </div>

      <div style={{ marginBottom: 12, color: palette.text }}>{post.content}</div>

      {post.images?.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {post.images.map((img, i) => (
            <img
              key={i}
              src={img.url}
              alt=""
              style={{ width: 96, height: 96, borderRadius: 8, objectFit: 'cover' }}
            />
          ))}
        </div>
      )}

      {post.videoUrl && (
        <div style={{ marginTop: 12 }}>
          <video src={post.videoUrl} controls style={{ width: '100%', borderRadius: 8 }} />
        </div>
      )}

      <div style={{ fontSize: 14, opacity: 0.85, marginTop: 16 }}>
        👍 {likeCount} Likes • 💬 {commentCount} Comments • 🔁 {shareCount} Shares
      </div>

      <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
        <button
          style={{
            ...buttonStyle,
            background: liked ? palette.text : palette.accent,
            color: liked ? palette.bg : '#fff',
          }}
          onMouseDown={animateTap}
          onClick={toggleLike}
        >
          {liked ? '💔 Unlike' : '👍 Like'}
        </button>

        <button style={buttonStyle} onMouseDown={animateTap} onClick={handleShare}>
          🔁 Share
        </button>
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
        <input
          type="text"
          placeholder="Add a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          style={inputStyle}
        />
        <button style={buttonStyle} onMouseDown={animateTap} onClick={handleSendComment}>
          Send
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <button
          style={{
            ...buttonStyle,
            background: palette.surface,
            color: palette.text,
            border: `1px solid ${palette.border}`,
          }}
          onClick={() => setSortNewest((p) => !p)}
        >
          Sort: {sortNewest ? 'Newest First' : 'Oldest First'}
        </button>
      </div>

      <div style={{ marginTop: 20 }}>
        {commentsList.map((c) => (
          <div key={c.id} style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              {c.photoURL ? (
                <img src={c.photoURL} alt="" style={{ width: 40, height: 40, borderRadius: '50%' }} />
              ) : (
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#94a3b8' }} />
              )}

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ fontWeight: 700 }}>{c.displayName}</div>
                  <div style={{ fontSize: 12, opacity: 0.6 }}>{c.timestamp?.toDate?.().toLocaleString?.()}</div>
                </div>

                <div style={{ fontSize: 14, opacity: 0.95, marginTop: 6 }}>{c.content}</div>

                <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                  <input
                    type="text"
                    placeholder="Reply..."
                    value={replyText[c.id] || ''}
                    onChange={(e) => setReplyText((p) => ({ ...p, [c.id]: e.target.value }))}
                    style={{ ...inputStyle, maxWidth: 480 }}
                  />
                  <button
                    style={buttonStyle}
                    onMouseDown={animateTap}
                    onClick={async () => {
                      const txt = replyText[c.id];
                      if (!txt?.trim()) return;
                      await handleSendReply({ commentId: c.id, content: txt });
                    }}
                  >
                    Reply
                  </button>

                  <VoiceReplyInput
                    commentId={c.id}
                    postId={post.id}
                    parentReplyId={null}
                    user={auth.currentUser}
                    onSend={async ({ audioURL, tone }) => {
                      await handleSendReply({ commentId: c.id, audioURL, tone });
                    }}
                  />
                </div>

                {/* threaded replies */}
                <div style={{ marginTop: 12 }}>{renderReplyThread(c.id)}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}