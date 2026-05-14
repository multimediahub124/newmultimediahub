const CLIENT_ID = 'd39e9f5e97d045bb84a7ee883a010592';
const CLIENT_SECRET = '7c5fbb3f0dd44b7c8ff938ef9d82952c';

async function testMarketSearch() {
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

  console.log('Searching for "Neel Akash" with market=US...');
  const res = await fetch('https://api.spotify.com/v1/search?q=Neel%20Akash&type=artist&limit=1&market=US', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const data = await res.json();
  const artist = data.artists.items[0];
  
  if (artist) {
    console.log('NAME:', artist.name);
    console.log('FOLLOWERS:', artist.followers?.total);
    console.log('POPULARITY:', artist.popularity);
  }
}

testMarketSearch();
