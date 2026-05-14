const CLIENT_ID = 'd39e9f5e97d045bb84a7ee883a010592';
const CLIENT_SECRET = '7c5fbb3f0dd44b7c8ff938ef9d82952c';

async function testSpotify() {
  try {
    console.log('Fetching token...');
    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64')
      },
      body: 'grant_type=client_credentials'
    });

    const tokenData = await tokenResponse.json();
    console.log('Token Response Status:', tokenResponse.status);
    console.log('Token Data:', JSON.stringify(tokenData, null, 2));

    if (!tokenData.access_token) {
      console.error('Failed to get token');
      return;
    }

    console.log('\nSearching for "Arijit Singh"...');
    const searchResponse = await fetch('https://api.spotify.com/v1/search?q=Arijit%20Singh&type=artist&limit=1', {
      headers: {
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });

    const searchData = await searchResponse.json();
    console.log('Search Response Status:', searchResponse.status);
    console.log('Search Data:', JSON.stringify(searchData, null, 2));

  } catch (error) {
    console.error('Error during test:', error);
  }
}

testSpotify();
