const fetch = require('node-fetch');

async function getToken() {
  const response = await fetch('http://localhost:3000/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      roomName: 'voice-agent-room',
      participantName: 'admin',
      agentName: 'voice-agent'
    }),
  });

  if (!response.ok) {
    throw new Error(`Error: ${response.status}`);
  }

  const data = await response.json();
  return data.accessToken;
}

getToken()
  .then(token => {
    console.log('NEXT_PUBLIC_LIVEKIT_TOKEN=' + token);
    console.log('\nAdd this to your .env file:');
    console.log(`NEXT_PUBLIC_LIVEKIT_TOKEN=${token}`);
  })
  .catch(error => {
    console.error('Error fetching token:', error.message);
    console.log('\nMake sure your Next.js development server is running (npm run dev)');
  });
