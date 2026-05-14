const CLIENT_ID = 'd39e9f5e97d045bb84a7ee883a010592';
const CLIENT_SECRET = '7c5fbb3f0dd44b7c8ff938ef9d82952c';

async function testBypass() {
  const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64')
    },
    body: 'grant_type=client_credentials'
  });
  const tokenData = await tokenResponse.json();
  const token = tokenData.access_token;

  const id = '76HDpXm9s2VHlMosK0kf8Z'; // Neel Akash
  const directUrl = `https://api.spotify.com/v1/artists/${id}`;
  const bypassUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(directUrl)}`;
  
  console.log(`Testing allorigins bypass for ${id}...`);
  const res = await fetch(bypassUrl, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  console.log('Status:', res.status);
  const data = await res.json();
  console.log('Followers:', data.followers?.total);
  console.log('Popularity:', data.popularity);
}

testBypass();
