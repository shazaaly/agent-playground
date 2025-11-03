const { AccessToken, RoomGrant } = require('livekit-server-sdk');

const apiKey = 'APIQLhdV7x8h8Cf';
const apiSecret = 'E9985SIoneTjTsVWebVXXxf6EbaRedgmy0xf64DqlDqG';
const roomName = 'voice-agent-room';

const at = new AccessToken(apiKey, apiSecret, {
  identity: `user-${Math.random().toString(36).substring(2, 9)}`,
  name: 'Voice Agent User',
});

// Add room grant
const grant = new RoomGrant({
  room: roomName,
  canPublish: true,
  canSubscribe: true,
});
at.addGrant(grant);

// Generate token
const token = at.toJwt();
console.log('NEXT_PUBLIC_LIVEKIT_TOKEN=' + token);
