const axios = require('axios');

async function testWithToken() {
  try {
    const login = await axios.post('http://localhost:3001/api/auth/login', {
      identifier: 'pushpa@gmail.com',
      password: 'password123'
    });

    const token = login.data.data.accessToken;
    console.log('Login successful! Access token:', token.substring(0, 30) + '...');

    const headers = { Authorization: `Bearer ${token}` };

    const urls = [
      'http://localhost:3001/api/students-parents/parent-children',
      'http://localhost:3001/api/parents/children',
      'http://localhost:3001/api/parent-children',
      'http://localhost:5173/api/students-parents/parent-children'
    ];

    for (const url of urls) {
      try {
        console.log(`\nTesting: ${url}`);
        const res = await axios.get(url, { headers });
        console.log(`  ✓ STATUS: ${res.status}`);
        console.log(`  ✓ DATA COUNT: ${res.data.data ? res.data.data.length : 0}`);
        if (res.data.data && res.data.data.length > 0) {
          console.log(`  ✓ CHILD NAME: ${res.data.data[0].name}`);
        }
      } catch (err) {
        console.log(`  ✗ FAILED: ${err.response?.status} - ${JSON.stringify(err.response?.data || err.message)}`);
      }
    }

    process.exit(0);
  } catch (err) {
    console.error('Login error:', err.response?.data || err.message);
    process.exit(1);
  }
}

testWithToken();
