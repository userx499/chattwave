import React, { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

export default function WaveformPreview({ audioURL }) {
  const containerRef = useRef(null);
  const waveRef = useRef(null);

  useEffect(() => {
    if (!audioURL || !containerRef.current) return;

    if (waveRef.current) {
      waveRef.current.destroy();
    }

    waveRef.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor: '#94a3b8',
      progressColor: '#0ea5a5',
      height: 60,
      barWidth: 2,
      responsive: true,
    });

    waveRef.current.load(audioURL);

    return () => waveRef.current?.destroy();
  }, [audioURL]);

  return (
    <div>
      <div ref={containerRef} />
      <div style={{ marginTop: 8 }}>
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
      </div>
    </div>
  );
}