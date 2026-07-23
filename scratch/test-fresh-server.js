const express = require('express');
const path = require('path');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const env = require('../backend/config/env');
const studentRoutes = require('../backend/routes/studentRoutes');
const authRoutes = require('../backend/routes/authRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/students-parents', studentRoutes);

const server = app.listen(3005, async () => {
  console.log('Fresh test server running on port 3005...');
  const axios = require('axios');
  try {
    const login = await axios.post('http://localhost:3005/api/auth/login', {
      identifier: 'pushpa@gmail.com',
      password: 'password123'
    });

    const token = login.data.data.accessToken;
    console.log('Token extracted:', token.substring(0, 35) + '...');

    const res = await axios.get('http://localhost:3005/api/students-parents/parent-children', {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log('\n--- SUCCESS RESPONSE FROM FRESH SERVER (200 OK) ---');
    console.log(JSON.stringify(res.data, null, 2));
    server.close();
    process.exit(0);
  } catch (err) {
    console.error('Error on 3005:', err.response?.data || err.message);
    server.close();
    process.exit(1);
  }
});
