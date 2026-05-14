
async function testSpotify() {
  const CLIENT_ID = 'd39e9f5e97d045bb84a7ee883a010592';
  const CLIENT_SECRET = '7c5fbb3f0dd44b7c8ff938ef9d82952c';

  console.log('Fetching token...');
  try {
    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64')
      },
      body: 'grant_type=client_credentials'
    });

    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      console.error('Failed to get token:', tokenData);
      return;
    }
    const token = tokenData.access_token;
    console.log('Token obtained.');

    const artistId = '4YRxDV8wJFPHPTeXepOstw'; // Arijit Singh (Corrected ID)
    
    const endpoints = [
      { name: 'Search Artist', url: `https://api.spotify.com/v1/search?q=Arijit+Singh&type=artist&limit=1` },
      { name: 'Artist Details', url: `https://api.spotify.com/v1/artists/${artistId}` },
      { name: 'Top Tracks', url: `https://api.spotify.com/v1/artists/${artistId}/top-tracks?market=IN` },
      { name: 'Search Tracks by Artist', url: `https://api.spotify.com/v1/search?q=artist:Arijit+Singh&type=track&limit=5` }
    ];

    for (const endpoint of endpoints) {
      console.log(`Testing ${endpoint.name} (${endpoint.url})...`);
      const response = await fetch(endpoint.url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log(`${endpoint.name} Status: ${response.status}`);
      const data = await response.json();
      if (!response.ok) {
        console.log(`${endpoint.name} Error:`, JSON.stringify(data));
      } else {
        if (endpoint.name === 'Search Artist') {
          const artist = data.artists.items[0];
          console.log(`Search Artist Result: ${artist.name} (ID: ${artist.id})`);
          console.log(`Followers: ${artist.followers?.total}, Popularity: ${artist.popularity}`);
        } else if (endpoint.name === 'Artist Details') {
          console.log(`Artist Details Result: ${data.name}`);
          console.log(`Followers: ${data.followers?.total}, Popularity: ${data.popularity}`);
        } else {
          console.log(`${endpoint.name} Success: ${(data.tracks || data.artists || []).length} items`);
        }
      }
    }
  } catch (err) {
    console.error('Script error:', err);
  }
}

testSpotify();
