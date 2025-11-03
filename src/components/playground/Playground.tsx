"use client";
import { useEffect } from "react";
import { 
  LiveKitRoom,
  useTracks,
  useLocalParticipant,
  useVoiceAssistant,
  RoomAudioRenderer
} from "@livekit/components-react";
import dynamic from "next/dynamic";

// Dynamically import the Agent component to avoid SSR issues with WebRTC
const Agent = dynamic(() => import("@/pages/agent"), { ssr: false });

export default function Playground() {
  const roomUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;
  const token = process.env.NEXT_PUBLIC_LIVEKIT_TOKEN;

  if (!roomUrl || !token) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-600 p-4 bg-red-50 rounded-lg">
          Error: Missing LiveKit configuration. Please check your environment variables.
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom
      serverUrl={roomUrl}
      token={token}
      connect={true}
      audio={true}
      video={false}
      onDisconnected={() => {
        console.log("Disconnected from room");
      }}
      className="h-screen"
    >
      <RoomContent />
      <RoomAudioRenderer />
      <Agent />
    </LiveKitRoom>
  );
}

function RoomContent() {
  const tracks = useTracks();
  const local = useLocalParticipant();
  const assistant = useVoiceAssistant();

  useEffect(() => {
    console.log("[Playground] Tracks:", tracks.length);
    if (local?.localParticipant) {
      console.log("[Playground] Local participant:", local.localParticipant.identity);
    }
    if (assistant) {
      console.log("[Playground] Assistant state:", assistant.state);
    }
  }, [tracks, local, assistant]);

  return null; // The Agent component handles the UI
}