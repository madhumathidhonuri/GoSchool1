const axios = require('axios');

async function testFullParentFlow() {
  try {
    const baseURL = 'http://localhost:3001';
    console.log('1. Logging in as pushpa@gmail.com...');

    const loginRes = await axios.post(`${baseURL}/api/auth/login`, {
      identifier: 'pushpa@gmail.com',
      password: 'password123'
    });

    console.log('Login success:', loginRes.data.success);
    const token = loginRes.data.data.token;
    const user = loginRes.data.data.user;
    console.log('User in response:', user);

    console.log('\n2. Calling GET /api/students-parents/parent-children with JWT token...');
    const childrenRes = await axios.get(`${baseURL}/api/students-parents/parent-children`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('Parent Children API Response:');
    console.log(JSON.stringify(childrenRes.data, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('Error in test flow:', err.response?.data || err.message);
    process.exit(1);
  }
}

testFullParentFlow();
