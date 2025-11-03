import { useState, useEffect, useRef } from 'react';

type AudioAnalyserHook = {
  isSpeaking: boolean;
  setupAnalyser: (stream: MediaStream) => void;
  cleanup: () => void;
};

export const useAudioAnalyser = (): AudioAnalyserHook => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number>();

  const setupAnalyser = (stream: MediaStream) => {
    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const audioContext = audioContextRef.current || new AudioContext();
    audioContextRef.current = audioContext;
    
    const analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyserRef.current = analyser;

    const source = audioContext.createMediaStreamSource(stream);
    source.connect(analyser);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const checkSpeaking = () => {
      if (!analyserRef.current) return;
      
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / bufferLength;
      setIsSpeaking(average > 10); // Adjust threshold as needed
      animationFrameRef.current = requestAnimationFrame(checkSpeaking);
    };

    checkSpeaking();
  };

  const cleanup = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }
    if (audioContextRef.current?.state !== 'closed') {
      audioContextRef.current?.close();
    }
  };

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  return { isSpeaking, setupAnalyser, cleanup };
};
