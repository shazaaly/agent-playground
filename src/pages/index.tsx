// "use client";

// import { useState, useEffect, useRef } from "react";
// import Layout from "../components/layout";
// import Link from "next/link";

// export default function HomePage() {
//   const [isMuted, setIsMuted] = useState(true);
//   const [isSpeaking, setIsSpeaking] = useState(false);
//   const audioStreamRef = useRef<MediaStream | null>(null);
//   const analyserRef = useRef<AnalyserNode | null>(null);
//   const audioContextRef = useRef<AudioContext | null>(null);
//   const rafRef = useRef<number>();

//   const setupAnalyser = (stream: MediaStream) => {
//     const context = new AudioContext();
//     const source = context.createMediaStreamSource(stream);
//     const analyser = context.createAnalyser();
//     analyser.fftSize = 512;
//     source.connect(analyser);
//     audioContextRef.current = context;
//     analyserRef.current = analyser;

//     const dataArray = new Uint8Array(analyser.frequencyBinCount);
//     const detect = () => {
//       analyser.getByteFrequencyData(dataArray);
//       const volume = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
//       setIsSpeaking(volume > 30); // threshold
//       rafRef.current = requestAnimationFrame(detect);
//     };
//     detect();
//   };

//   const cleanup = () => {
//     cancelAnimationFrame(rafRef.current!);
//     analyserRef.current?.disconnect();
//     audioContextRef.current?.close();
//     if (audioStreamRef.current) {
//       audioStreamRef.current.getTracks().forEach((t) => t.stop());
//     }
//   };

//   const toggleMic = async () => {
//     const newMuted = !isMuted;
//     setIsMuted(newMuted);

//     if (!newMuted) {
//       try {
//         const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
//         audioStreamRef.current = stream;
//         setupAnalyser(stream);
//         console.log("[Mic] Stream started");
//       } catch (err) {
//         console.error("[Mic] Error accessing mic:", err);
//       }
//     } else {
//       console.log("[Mic] Muted");
//       cleanup();
//       setIsSpeaking(false);
//     }
//   };

//   useEffect(() => cleanup, []);

//   return (
//     <Layout>
//       <div className="max-w-4xl mx-auto p-6 text-center">
//         <h1 className="text-3xl font-bold text-indigo-700 mb-6">
//           Voice Assistant Playground
//         </h1>

//         <p className="mb-6 text-gray-700">
//           Welcome to the Voice Assistant Playground. Click below to try the voice assistant or test your microphone.
//         </p>

//         <div className="flex justify-center space-x-4 mb-8">
//           <button
//             onClick={toggleMic}
//             className={`px-6 py-3 rounded-full font-medium text-white ${
//               isMuted ? "bg-red-500" : "bg-green-500"
//             } hover:opacity-90 transition-opacity`}
//           >
//             {isMuted ? "🎙️ Enable Mic" : "🔇 Disable Mic"}
//           </button>

//           <div className="flex items-center space-x-2">
//             <div
//               className={`w-3 h-3 rounded-full ${
//                 isSpeaking ? "bg-green-500" : "bg-gray-300"
//               } transition-colors`}
//             ></div>
//             <span className="text-sm text-gray-600">
//               {isSpeaking ? "Speaking..." : "Quiet"}
//             </span>
//           </div>
//         </div>

//         <Link
//           href="/playground"
//           className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200"
//         >
//           Open Playground
//         </Link>
//       </div>
//     </Layout>
//   );
// }

"use client";

import Layout from "../components/layout";
import Link from "next/link";
import { useVoiceControl } from "../hooks/useVoiceControl";

export default function HomePage() {
  const { isMuted, isSpeaking, isListening, toggleMic } = useVoiceControl();

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold text-indigo-700 mb-6">
          Voice Assistant Playground
        </h1>

        <p className="mb-6 text-gray-700">
          Welcome to the Voice Assistant Playground. Click below to try the voice assistant or test your microphone.
        </p>

        <div className="flex flex-col items-center space-y-4 mb-8">
          <button
            onClick={toggleMic}
            className={`px-6 py-3 rounded-full font-medium text-white ${
              isMuted ? "bg-red-500" : "bg-green-500"
            } hover:opacity-90 transition-opacity`}
          >
            {isMuted ? "🎙️ Enable Voice Control" : "🔇 Disable Voice Control"}
          </button>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  isSpeaking ? "bg-green-500" : "bg-gray-300"
                } transition-colors`}
              ></div>
              <span className="text-sm text-gray-600">
                {isSpeaking ? "Voice Detected" : "Quiet"}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  isListening ? "bg-blue-500" : "bg-gray-300"
                } transition-colors`}
              ></div>
              <span className="text-sm text-gray-600">
                {isListening ? "Listening..." : "Not Listening"}
              </span>
            </div>
          </div>
        </div>

        <div className="space-x-4">
          <Link
            href="/playground"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200"
          >
            Open Playground
          </Link>
          <Link
            href="/dashboard"
            className="inline-block bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-medium py-2 px-6 rounded-lg transition-colors duration-200"
          >
            Go to Dashboard
          </Link>
        </div>

        {!isMuted && (
          <div className="mt-8 p-4 bg-indigo-50 rounded-lg">
            <p className="text-indigo-700 font-medium">Try saying:</p>
            <p className="text-gray-600">"Go to dashboard" or "Open playground"</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
