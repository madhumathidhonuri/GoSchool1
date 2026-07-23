const axios = require('axios');
const http = require('http');

async function diagnosePort3001() {
  console.log('--- DIAGNOSING PORT 3001 SERVER ---');
  try {
    const res = await axios.get('http://localhost:3001/health');
    console.log('Health check status:', res.status);
    console.log('Health check data:', res.data);
  } catch (err) {
    console.log('Health check failed:', err.response?.status, err.message);
  }

  try {
    console.log('\nTesting GET http://localhost:3001/api/students-parents/parent-children ...');
    const res = await axios.get('http://localhost:3001/api/students-parents/parent-children');
    console.log('Status:', res.status);
  } catch (err) {
    console.log('Status:', err.response?.status);
    console.log('Headers:', err.response?.headers);
    console.log('Body:', err.response?.data);
  }

  process.exit(0);
}

diagnosePort3001();
