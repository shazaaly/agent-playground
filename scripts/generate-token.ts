const { AccessToken } = require('livekit-server-sdk');
require('dotenv').config({ path: '.env.local' });

const apiKey = process.env.LIVEKIT_API_KEY;
const apiSecret = process.env.LIVEKIT_API_SECRET;

if (!apiKey || !apiSecret) {
  console.error("Missing required environment variables");
  process.exit(1);
}

// Generate a random user ID
const userId = `user-${Math.random().toString(36).substring(2, 9)}`;
const roomName = process.env.LIVEKIT_ROOM || 'voice-agent-room';

// Create token
const at = new AccessToken(apiKey, apiSecret, {
  identity: userId,
  name: userId,
});

// Add grant for the room
at.addGrant({
  roomJoin: true,
  room: roomName,
  canPublish: true,
  canSubscribe: true,
});

const token = at.toJwt();
console.log('Generated token:');
console.log(token);

// Output the token in a format that can be used in .env
console.log('\nAdd this to your .env.local file:');
console.log(`NEXT_PUBLIC_LIVEKIT_TOKEN=${token}`);
