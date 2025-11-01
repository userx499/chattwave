import React, { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';

export default function VoiceReplyPlayer({ audioURL, tone }) {
  const containerRef = useRef(null);
  const waveRef = useRef(null);
  const [speed, setSpeed] = useState(1);

  const toneStyles = {
    original: { waveColor: '#94a3b8', progressColor: '#0ea5a5' },
    robot: { waveColor: '#22c55e', progressColor: '#16a34a' },
    chipmunk: { waveColor: '#f472b6', progressColor: '#ec4899' },
    deep: { waveColor: '#64748b', progressColor: '#1e293b' },
  };

  useEffect(() => {
    if (!audioURL || !containerRef.current) return;

    if (waveRef.current) waveRef.current.destroy();

    const { waveColor, progressColor } = toneStyles[tone] || toneStyles.original;

    waveRef.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor,
      progressColor,
      height: 60,
      barWidth: 2,
      responsive: true,
    });

    waveRef.current.load(audioURL);
    waveRef.current.setPlaybackRate(speed);

    return () => waveRef.current?.destroy();
  }, [audioURL, speed, tone]);

  return (
    <div style={{ marginTop: 8 }}>
      <div ref={containerRef} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 6 }}>
        <button
          onClick={() => waveRef.current?.playPause()}
          style={{
            padding: '6px 12px',
            borderRadius: 6,
            background: '#0ea5a5',
            color: '#fff',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          ▶️ Play / Pause
        </button>
        <select
          value={speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          style={{
            padding: '6px',
            borderRadius: 6,
            border: '1px solid #94a3b8',
            background: '#f3f4f6',
            fontWeight: 500,
          }}
        >
          <option value={1}>1x</option>
          <option value={1.5}>1.5x</option>
          <option value={0.75}>0.75x</option>
        </select>
        <span
          style={{
            padding: '4px 8px',
            background: '#e2e8f0',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 600,
            color: '#0f1724',
          }}
        >
          🎭 {tone}
        </span>
      </div>
    </div>
  );
}