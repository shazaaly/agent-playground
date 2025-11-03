"use client";

import Layout from "../components/layout";
import { useVoiceControl } from "../hooks/useVoiceControl";

export default function SettingsPage() {
  const { isMuted, isSpeaking, isListening, toggleMic } = useVoiceControl();

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-indigo-700 mb-6">Settings</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Voice Control</h2>
          
          <div className="flex flex-col items-center space-y-6">
            <button
              onClick={toggleMic}
              className={`px-6 py-3 rounded-full font-medium text-white ${
                isMuted ? "bg-red-500" : "bg-green-500"
              } hover:opacity-90 transition-opacity`}
            >
              {isMuted ? "🎙️ Enable Voice Control" : "🔇 Disable Voice Control"}
            </button>

            <div className="flex items-center space-x-6">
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

            {!isMuted && (
              <div className="mt-2 p-4 bg-indigo-50 rounded-lg text-center">
                <p className="text-indigo-700 font-medium mb-1">Try saying:</p>
                <p className="text-gray-600">"Go to dashboard" or "Open settings"</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Settings</h2>
          <p className="text-gray-600">Adjust your preferences here.</p>
          
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-gray-700">Dark Mode</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b">
              <span className="text-gray-700">Notifications</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
