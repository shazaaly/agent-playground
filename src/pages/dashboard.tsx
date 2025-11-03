"use client";

import Layout from "../components/layout";
import { useVoiceControl } from "../hooks/useVoiceControl";

export default function DashboardPage() {
  const { isMuted, isSpeaking, isListening, toggleMic } = useVoiceControl();

  return (
    <Layout>
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-700">Dashboard</h1>
          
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
            
            <button
              onClick={toggleMic}
              className={`px-4 py-2 rounded-full text-sm font-medium text-white ${
                isMuted ? "bg-red-500" : "bg-green-500"
              } hover:opacity-90 transition-opacity flex items-center space-x-2`}
            >
              <span>{isMuted ? "🎙️" : "🔇"}</span>
              <span>{isMuted ? "Enable Voice" : "Mute"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Users</h3>
            <p className="text-3xl font-bold text-indigo-600">1,234</p>
            <p className="text-sm text-green-600 mt-1">+12% from last month</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Active Now</h3>
            <p className="text-3xl font-bold text-indigo-600">342</p>
            <p className="text-sm text-green-600 mt-1">+5% from yesterday</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Total Revenue</h3>
            <p className="text-3xl font-bold text-indigo-600">$24,780</p>
            <p className="text-sm text-green-600 mt-1">+8% from last month</p>
          </div>

          {/* Recent Activity */}
          <div className="md:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-start space-x-4 p-2 hover:bg-gray-50 rounded">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800">New user registered</p>
                    <p className="text-xs text-gray-500">2 minutes ago</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-md text-sm font-medium transition-colors">
                Generate Report
              </button>
              <button className="w-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 py-2 px-4 rounded-md text-sm font-medium transition-colors">
                View Analytics
              </button>
              <button className="w-full bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 py-2 px-4 rounded-md text-sm font-medium transition-colors">
                Manage Users
              </button>
            </div>
          </div>
        </div>

        {!isMuted && (
          <div className="mt-8 p-4 bg-indigo-50 rounded-lg text-center">
            <p className="text-indigo-700 font-medium">Try saying:</p>
            <p className="text-gray-600">"Go to settings" or "Show me the dashboard"</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
