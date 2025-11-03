"use client";
import { RoomEvent } from 'livekit-client';
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LiveKitRoom,
  RoomAudioRenderer,
  useVoiceAssistant,
  useRoomContext,
} from "@livekit/components-react";

export default function AgentPage() {
  console.log('AgentPage component mounted');
  useEffect(() => {
    console.log('Component mounted, checking environment...');
    console.log('NODE_ENV:', process.env.NODE_ENV);
    console.log('LiveKit URL:', process.env.NEXT_PUBLIC_LIVEKIT_URL ? 'Set' : 'Not set');
  }, []);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>();
  const router = useRouter();

  const room = useRoomContext();
  const voiceAssistant = useVoiceAssistant();

  // Setup analyser for detecting agent speech
  const setupAnalyser = (stream: MediaStream) => {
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
  };

  // Cleanup audio context & analyser
  const cleanup = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    analyserRef.current?.disconnect();
    audioContextRef.current?.close();
    setIsSpeaking(false);
  };

  // Attach voice assistant audio track
  useEffect(() => {
    if (!voiceAssistant || !isConnected || !audioRef.current) return;

    const trackRef = voiceAssistant.audioTrack;
    if (trackRef?.publication?.track) {
      const stream = new MediaStream([trackRef.publication.track.mediaStreamTrack]);
      audioRef.current.srcObject = stream;
      setupAnalyser(stream);
    }

    return () => {
      if (audioRef.current) audioRef.current.srcObject = null;
      cleanup();
    };
  }, [voiceAssistant, isConnected]);

  // Handle room events and navigation
  useEffect(() => {
    if (!room) return;

    // Debug all room events
    const eventTypes = [
      RoomEvent.Connected,
      RoomEvent.Disconnected,
      RoomEvent.Reconnecting,
      RoomEvent.Reconnected,
      RoomEvent.DataReceived,
      RoomEvent.TrackPublished,
      RoomEvent.TrackSubscribed,
      RoomEvent.ParticipantConnected
    ] as const;

    const eventHandlers = new Map<RoomEvent, (...args: any[]) => void>();

    // Add debug event listeners
    eventTypes.forEach((eventType) => {
      const handler = (...args: any[]) => {
        console.log(`[Room Event] ${eventType}:`, args);
      };
      eventHandlers.set(eventType, handler);
      room.on(eventType, handler);
    });

    // Handle navigation commands
    const handleData = (payload: Uint8Array) => {
      try {
        const msgString = new TextDecoder().decode(payload);
        console.log('[Navigation] Raw data received:', { 
          length: payload.byteLength,
          firstBytes: Array.from(payload.slice(0, 10)),
          string: msgString
        });
        
        // Try to parse as JSON
        let msg;
        try {
          msg = JSON.parse(msgString);
          console.log('[Navigation] Parsed message:', msg);
        } catch (parseError) {
          console.error('[Navigation] Failed to parse message as JSON:', {
            error: parseError,
            raw: msgString
          });
          return;
        }
        
        // Check for navigation command
        if (msg.type === "agent-navigation-url" && msg.url) {
          console.log('[Navigation] Attempting to navigate to:', msg.url);
          try {
            router.push(msg.url);
            console.log('[Navigation] Navigation initiated');
          } catch (navError) {
            console.error('[Navigation] Navigation failed:', navError);
          }
        } else if (msg.text) {
          // Log any text commands we receive
          console.log('[Navigation] Received text command:', msg.text);
          
          // Simple voice command handling
          if (msg.text.toLowerCase().includes('dashboard')) {
            console.log('[Navigation] Dashboard command detected, navigating...');
            router.push('/dashboard');
          }
        }
      } catch (err) {
        console.error("[Navigation] Error handling message:", {
          error: err,
          stack: err
        });
      }
    };

    room.on(RoomEvent.DataReceived, handleData);

    // Cleanup
    return () => {
      eventTypes.forEach((eventType) => {
        const handler = eventHandlers.get(eventType);
        if (handler) {
          room.off(eventType, handler);
        }
      });
      room.off(RoomEvent.DataReceived, handleData);
    };
  }, [room, router]);

  if (!process.env.NEXT_PUBLIC_LIVEKIT_URL || !process.env.NEXT_PUBLIC_LIVEKIT_TOKEN) {
    return <div>Missing LiveKit configuration</div>;
  }

  return (
    <LiveKitRoom
      connect={true}
      audio={true}
      video={false}
      serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
      token={process.env.NEXT_PUBLIC_LIVEKIT_TOKEN}
      data-lk-theme="default"
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "20px",
      }}
      onConnected={() => {
        console.log('LiveKit connected!');
        setIsConnected(true);
        setConnectionStatus('connected');
      }}
      onDisconnected={() => {
        console.log('LiveKit disconnected');
        setIsConnected(false);
        setConnectionStatus('disconnected');
      }}
      onError={(error) => {
        console.error('LiveKit error:', error);
        setConnectionStatus(`error: ${error.message}`);
      }}
    >
      {/* Debug info */}
      <div className="fixed top-4 right-4 bg-black bg-opacity-70 text-white p-2 rounded text-xs">
        <div>Status: {connectionStatus}</div>
        <div>Room: {room?.name || 'Not connected'}</div>
      </div>

      {/* Agent audio */}
      <audio ref={audioRef} autoPlay playsInline />

      {/* Remote participant audio */}
      <RoomAudioRenderer />

      {/* Speaking indicator */}
      <div className="flex items-center space-x-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isSpeaking ? "bg-green-500" : "bg-gray-300"
          } transition-colors`}
        ></div>
        <span className="text-sm text-gray-600">
          {isSpeaking ? "Agent Speaking..." : "Silent"}
        </span>
      </div>

      {/* Test navigation button */}
      <button 
        onClick={() => {
          console.log('Test navigation to dashboard');
          router.push('/dashboard');
        }}
        className="fixed bottom-4 right-4 bg-blue-500 text-white px-4 py-2 rounded"
      >
        Test Navigation
      </button>
    </LiveKitRoom>
  );
}