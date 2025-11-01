import { useState, useRef } from 'react';

export default function useVoiceEffects() {
  const [recording, setRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioURL, setAudioURL] = useState('');
  const [tone, setTone] = useState('original');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const sourceRef = useRef(null);
  const streamRef = useRef(null);

  const applyToneEffect = (source, context, tone) => {
    const gainNode = context.createGain();

    if (tone === 'chipmunk') {
      const biquad = context.createBiquadFilter();
      biquad.type = 'highshelf';
      biquad.frequency.value = 3000;
      biquad.gain.value = 15;
      source.connect(biquad).connect(gainNode);
    } else if (tone === 'deep') {
      const biquad = context.createBiquadFilter();
      biquad.type = 'lowshelf';
      biquad.frequency.value = 300;
      biquad.gain.value = 15;
      source.connect(biquad).connect(gainNode);
    } else if (tone === 'robot') {
      const oscillator = context.createOscillator();
      const ringGain = context.createGain();
      oscillator.frequency.value = 30;
      oscillator.connect(ringGain.gain);
      ringGain.connect(gainNode);
      oscillator.start();
      source.connect(ringGain).connect(gainNode);
    } else {
      source.connect(gainNode);
    }

    gainNode.connect(context.destination);
  };

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;

    audioContextRef.current = new AudioContext();
    sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);

    applyToneEffect(sourceRef.current, audioContextRef.current, tone);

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
    audioContextRef.current?.close();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  };

  return {
    recording,
    audioBlob,
    audioURL,
    startRecording,
    stopRecording,
    setTone,
    tone,
  };
}