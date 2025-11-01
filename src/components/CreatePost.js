import React, { useState } from 'react';
import { auth, storage, db } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

export default function CreatePost({
  initialText = '',
  initialTag = '',
  initialEmoji = '✍️',
  darkMode = false,
  onDone = () => {},
  onCancel = () => {},
  showSlogan = false,
}) {
  const user = auth.currentUser;
  const [text, setText] = useState(initialText);
  const [images, setImages] = useState([]);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);

  const palette = {
    bg: darkMode ? '#0b1120' : '#f9fafb',
    cardBg: darkMode ? '#071428' : '#ffffff',
    surface: darkMode ? '#1e293b' : '#f3f4f6',
    text: darkMode ? '#e2e8f0' : '#0f1724',
    accent: darkMode ? '#14b8a6' : '#0ea5a5',
    border: darkMode ? '#334155' : '#e5e7eb',
  };

  const wrapperStyle = {
    position: 'relative',
    padding: 20,
    background: palette.cardBg,
    borderRadius: 12,
    boxShadow: darkMode ? '0 6px 18px rgba(0,0,0,0.6)' : '0 2px 8px rgba(0,0,0,0.06)',
    color: palette.text,
    width: '100%',
    maxWidth: 760,
    margin: '0 auto',
    boxSizing: 'border-box',
    transition: 'background 0.4s ease, color 0.4s ease',
  };

  const postButtonStyle = {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 10,
    padding: '8px 14px',
    background: palette.accent,
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  };

  const textareaStyle = {
    width: '100%',
    minHeight: 120,
    resize: 'vertical',
    padding: 12,
    borderRadius: 8,
    border: `1px solid ${palette.border}`,
    background: palette.surface,
    color: palette.text,
    boxSizing: 'border-box',
    fontSize: 15,
    transition: 'background 0.4s ease, color 0.4s ease',
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);
    const mapped = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages(mapped);
  };

  const handleVideoChange = (e) => {
    const f = e.target.files?.[0];
    if (f) setVideo({ file: f, preview: URL.createObjectURL(f) });
  };

  const handleSubmit = async () => {
    if (!user) return alert('Sign in to post');
    if (!text.trim() && images.length === 0 && !video)
      return alert('Add text or media');

    setLoading(true);
    try {
      const uploadedImages = await Promise.all(
        images.map((img) =>
          new Promise((resolve, reject) => {
            const storageRef = ref(storage, `posts/${user.uid}/${uuidv4()}`);
            const uploadTask = uploadBytesResumable(storageRef, img.file);
            uploadTask.on(
              'state_changed',
              null,
              reject,
              async () => {
                const url = await getDownloadURL(uploadTask.snapshot.ref);
                resolve(url);
              }
            );
          })
        )
      );

      let videoUrl = '';
      if (video) {
        const storageRef = ref(storage, `videos/${user.uid}/${uuidv4()}`);
        const uploadTask = uploadBytesResumable(storageRef, video.file);
        videoUrl = await new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            null,
            reject,
            async () => {
              const url = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(url);
            }
          );
        });
      }

      await addDoc(collection(db, 'posts'), {
        uid: user.uid,
        content: text.trim(),
        images: uploadedImages.map((url) => ({ url })),
        videoUrl,
        tag: initialTag,
        emoji: initialEmoji,
        timestamp: serverTimestamp(),
      });

      setText('');
      setImages([]);
      setVideo(null);
      onDone();
    } catch (err) {
      console.error(err);
      alert('Post failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={wrapperStyle}>
      {showSlogan && (
        <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>
          Share a moment, spark a conversation
        </div>
      )}

      <button style={postButtonStyle} onClick={handleSubmit} disabled={loading}>
        {loading ? 'Posting…' : 'Post'}
      </button>

      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#cbd5e1' }} />
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`${initialEmoji} Share something`}
          style={textareaStyle}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <label style={{ padding: '8px 12px', borderRadius: 8, background: palette.surface, cursor: 'pointer' }}>
          🖼️ Image
          <input type="file" accept="image/*" multiple hidden onChange={handleImageChange} />
        </label>

        <label style={{ padding: '8px 12px', borderRadius: 8, background: palette.surface, cursor: 'pointer' }}>
          🎥 Video
          <input type="file" accept="video/*" hidden onChange={handleVideoChange} />
        </label>

        <button
          onClick={() => {
            setText('');
            setImages([]);
            setVideo(null);
          }}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            background: palette.surface,
            color: palette.text,
            border: `1px solid ${palette.border}`,
          }}
          disabled={loading}
        >
          Clear
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {images.map((img, i) => (
          <div key={i} style={{ width: 96, height: 96, borderRadius: 8, overflow: 'hidden' }}>
            <img src={img.preview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ))}
        {video && (
          <div style={{ width: '100%', maxHeight: 220 }}>
            <video src={video.preview} controls style={{ width: '100%', borderRadius: 8 }} />
          </div>
        )}
      </div>
    </div>
  );
}