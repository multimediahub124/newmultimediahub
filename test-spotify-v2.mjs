import Buffer from 'node:buffer';
const CLIENT_ID = 'd39e9f5e97d045bb84a7ee883a010592';
const CLIENT_SECRET = '7c5fbb3f0dd44b7c8ff938ef9d82952c';

async function test() {
  try {
    const auth = Buffer.Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`
      },
      body: 'grant_type=client_credentials'
    });
    
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      console.log('TOKEN FAIL:', tokenData);
      return;
    }
    console.log('TOKEN SUCCESS');

    const searchRes = await fetch('https://api.spotify.com/v1/search?q=Arijit&type=artist&limit=5', {
      headers: { 'Authorization': `Bearer ${tokenData.access_token}` }
    });

    const searchData = await searchRes.json();
    if (searchRes.ok) {
      console.log('SEARCH SUCCESS');
      console.log('Results count:', searchData.artists.items.length);
      searchData.artists.items.forEach(a => console.log(`- ${a.name} (${a.popularity}%)`));
    } else {
      console.log('SEARCH FAIL:', searchRes.status);
      console.log(JSON.stringify(searchData, null, 2));
    }
  } catch (e) {
    console.error('TEST ERROR:', e);
  }
}
test();
