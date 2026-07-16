const axios = require('axios');

async function test() {
  try {
    console.log('Logging in...');
    const loginRes = await axios.post('http://localhost:3002/api/auth/login', {
      identifier: 'admin@fueltracks.in',
      password: 'password123'
    });
    
    const token = loginRes.data.data ? loginRes.data.data.accessToken : loginRes.data.accessToken;
    if (!token) {
      console.log('Login response structure:', loginRes.data);
      return;
    }
    console.log('Login successful. Token:', token.substring(0, 15) + '...');

    console.log('Fetching dashboard summary...');
    const summaryRes = await axios.get('http://localhost:3002/api/schools/summary', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log('API Response:', JSON.stringify(summaryRes.data, null, 2));
  } catch (err) {
    if (err.response) {
      console.error('API Error Response:', err.response.status, err.response.data);
    } else {
      console.error('Network Error:', err.message);
    }
  }
}

test();
