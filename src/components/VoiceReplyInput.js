import React, { useState } from 'react';
import { storage, db } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import useVoiceEffects from './useVoiceEffects';
import WaveformPreview from './WaveformPreview';

export default function VoiceReplyInput({ commentId, postId, user }) {
  const {
    recording,
    audioBlob,
    audioURL,
    startRecording,
    stopRecording,
    setTone,
    tone,
  } = useVoiceEffects();

  const [showTonePicker, setShowTonePicker] = useState(false);

  const uploadAndSend = async () => {
    if (!audioBlob || !user) return;

    const fileRef = ref(storage, `voiceReplies/${commentId}/${Date.now()}.webm`);
    await uploadBytes(fileRef, audioBlob);
    const url = await getDownloadURL(fileRef);

    await addDoc(collection(db, 'comments', commentId, 'replies'), {
      postId,
      parentId: commentId,
      uid: user.uid,
      displayName: user.displayName || 'Anonymous',
      photoURL: user.photoURL || null,
      type: 'audio',
      audioURL: url,
      tone,
      timestamp: serverTimestamp(),
    });
  };

  return (
    <div style={{ marginTop: 12 }}>
      <button
        onMouseDown={startRecording}
        onMouseUp={stopRecording}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowTonePicker(true);
        }}
        style={{
          padding: '10px 16px',
          borderRadius: 8,
          background: recording ? '#f87171' : '#0ea5a5',
          color: '#fff',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        {recording ? 'Recording...' : '🎤 Hold to Record'}
      </button>

      {showTonePicker && (
        <div style={{ marginTop: 10 }}>
          <strong>Choose a voice tone:</strong>
          <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
            {['original', 'robot', 'chipmunk', 'deep'].map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTone(t);
                  setShowTonePicker(false);
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  background: tone === t ? '#0ea5a5' : '#e2e8f0',
                  color: tone === t ? '#fff' : '#0f1724',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {audioURL && (
        <div style={{ marginTop: 12 }}>
          <WaveformPreview audioURL={audioURL} />
          <button
            onClick={uploadAndSend}
            style={{
              marginTop: 8,
              padding: '6px 12px',
              borderRadius: 6,
              background: '#10b981',
              color: '#fff',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
}