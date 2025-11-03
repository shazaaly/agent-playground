import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

interface VoiceCommand {
  keywords: string[];
  action: () => void;
  description: string;
}

export function useVoiceControl() {
  const [isMuted, setIsMuted] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recognitionRef = useRef<any>(null);
  const rafRef = useRef<number>();
  const router = useRouter();

  // Handle API calls
  const makeApiCall = async (url: string) => {
    const baseUrl = 'http://localhost:3000';
    try {
      const response = await fetch(`${baseUrl}/api/open-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || 'API request failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  // Handle voice commands
  const handleVoiceCommand = useCallback(async (transcript: string) => {
    const lowerTranscript = transcript.toLowerCase().trim();
    console.log('Processing voice command:', lowerTranscript);

    // Navigation commands - using Next.js router for same-tab navigation
    if (lowerTranscript.includes('dashboard') || 
        lowerTranscript.includes('الصفحة الرئيسية') || 
        lowerTranscript.includes('لوحة التحكم')) {
      console.log('Navigating to dashboard...');
      router.push('/dashboard');
      return;
    }
    
    // Settings command
    if (lowerTranscript.includes('settings') || 
        lowerTranscript.includes('setting') || 
        lowerTranscript.includes('الإعدادات')) {
      console.log('Navigating to settings...');
      router.push('/settings');
      return;
    }

    // Home command
    if (lowerTranscript.includes('home') || 
        lowerTranscript.includes('الرئيسية') || 
        lowerTranscript.includes('البداية')) {
      console.log('Navigating to home...');
      router.push('/');
      return;
    }

    // Open URL command
    if (lowerTranscript.startsWith('open ')) {
      let url = lowerTranscript.replace(/^open\s+/, '').trim();
      if (url) {
        console.log('Attempting to open URL:', url);
        if (!url.startsWith('http')) {
          url = `https://${url}`;
        }
        await makeApiCall(url);
      }
      return;
    }

    console.log('No matching command found for:', transcript);
  }, [router]);

  // Setup audio analysis
  const setupAnalyser = useCallback((stream: MediaStream) => {
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    audioContextRef.current = context;
    analyserRef.current = analyser;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    const detect = () => {
      analyser.getByteFrequencyData(dataArray);
      const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
      setIsSpeaking(volume > 30);
      rafRef.current = requestAnimationFrame(detect);
    };
    detect();
  }, []);

  // Cleanup function
  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    analyserRef.current?.disconnect();
    audioContextRef.current?.close();
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach(track => track.stop());
    }
  }, []);

  // Toggle microphone
  const toggleMic = useCallback(async () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);

    if (!newMuted) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        audioStreamRef.current = stream;
        setupAnalyser(stream);
        console.log("[Mic] Stream started");
      } catch (err) {
        console.error("[Mic] Error accessing mic:", err);
        setIsMuted(true);
      }
    } else {
      console.log("[Mic] Muted");
      cleanup();
      setIsSpeaking(false);
    }
  }, [isMuted, setupAnalyser, cleanup]);

  // Handle voice commands
  useEffect(() => {
    if (isMuted) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      console.error('Speech Recognition API not supported in this browser');
      return;
    }

    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;

    recognitionRef.current.onresult = (event: any) => {
      const transcript = Array.from(event.results)
        .map((result: any) => result[0]?.transcript || '')
        .join('')
        .toLowerCase();

      handleVoiceCommand(transcript);
    };

    recognitionRef.current.onstart = () => {
      console.log('Voice recognition started');
      setIsListening(true);
    };

    recognitionRef.current.onend = () => {
      console.log('Voice recognition ended');
      setIsListening(false);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsListening(false);
    };

    try {
      recognitionRef.current.start();
      console.log('Voice recognition started');
    } catch (err) {
      console.error('Error starting speech recognition:', err);
      setIsListening(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
          console.log('Voice recognition stopped');
        } catch (err) {
          console.error('Error stopping speech recognition:', err);
        }
      }
    };
  }, [isMuted, router]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [cleanup]);

  return {
    isMuted,
    isSpeaking,
    isListening,
    toggleMic,
  };
}
