const axios = require('axios');

async function testRoute() {
  try {
    const login = await axios.post('http://localhost:3001/api/auth/login', {
      identifier: 'pushpa@gmail.com',
      password: 'password123'
    });
    const token = login.data.data.token;

    console.log('Testing GET http://localhost:3001/api/students-parents/parent-children ...');
    const res = await axios.get('http://localhost:3001/api/students-parents/parent-children', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('STATUS:', res.status);
    console.log('RESPONSE:', res.data);
  } catch (err) {
    console.log('STATUS:', err.response?.status);
    console.log('DATA:', err.response?.data);
  }
}

testRoute();
