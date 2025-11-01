import React, { useState, useRef } from 'react';
import { storage, db } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function VoiceCommentInput({ postId, user }) {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState('');
  const [tone, setTone] = useState('original');
  const [showTonePicker, setShowTonePicker] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];

    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
      setAudioBlob(blob);
      setAudioURL(URL.createObjectURL(blob));
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setRecording(true);
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const uploadAndSend = async () => {
    if (!audioBlob || !user) return;

    const fileRef = ref(storage, `voiceComments/${postId}/${Date.now()}.webm`);
    await uploadBytes(fileRef, audioBlob);
    const url = await getDownloadURL(fileRef);

    await addDoc(collection(db, 'comments'), {
      postId,
      uid: user.uid,
      displayName: user.displayName || 'Anonymous',
      photoURL: user.photoURL || null,
      type: 'audio',
      audioURL: url,
      tone,
      timestamp: serverTimestamp(),
    });

    setAudioBlob(null);
    setAudioURL('');
    setTone('original');
  };

  const handleLongPress = () => {
    setShowTonePicker(true);
  };

  return (
    <div style={{ marginTop: 16 }}>
      <button
        onMouseDown={startRecording}
        onMouseUp={stopRecording}
        onTouchStart={startRecording}
        onTouchEnd={stopRecording}
        onContextMenu={(e) => {
          e.preventDefault();
          handleLongPress();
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
          <audio controls src={audioURL} />
          <button
            onClick={uploadAndSend}
            style={{
              marginLeft: 12,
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