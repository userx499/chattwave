import React, { useState } from 'react';
import { AudioRecorder } from 'react-audio-voice-recorder';

export default function VoiceRecorderWithEffects({ onSend }) {
  const [showEffects, setShowEffects] = useState(false);
  const [effect, setEffect] = useState('none');

  const handleLongPress = () => setShowEffects(true);
  const handleComplete = (blob) => {
    const url = URL.createObjectURL(blob);
    onSend({ audioUrl: url, effect });
    setShowEffects(false);
  };

  return (
    <div>
      <div
        onMouseDown={handleLongPress}
        onTouchStart={handleLongPress}
        style={{ padding: 12, borderRadius: 50, background: '#0ea5e9', color: '#fff' }}
      >
        🎤 Hold to record
      </div>

      {showEffects && (
        <div style={{ marginTop: 10 }}>
          {['none', 'chipmunk', 'robot', 'echo'].map(e => (
            <button
              key={e}
              onClick={() => setEffect(e)}
              style={{
                marginRight: 8,
                padding: '6px 12px',
                backgroundColor: effect === e ? '#2563eb' : '#e5e7eb',
                borderRadius: 6
              }}
            >
              {e}
            </button>
          ))}
        </div>
      )}

      <AudioRecorder
        onRecordingComplete={handleComplete}
        audioTrackConstraints={{ noiseSuppression: true, echoCancellation: true }}
        downloadOnSavePress={false}
        showVisualizer
      />
    </div>
  );
}