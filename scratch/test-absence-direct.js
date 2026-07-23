const express = require('express');
const path = require('path');
const cors = require('cors');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const studentRoutes = require('../backend/routes/studentRoutes');
const authRoutes = require('../backend/routes/authRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/students-parents', studentRoutes);

const server = app.listen(3006, async () => {
  console.log('Testing on port 3006...');
  const axios = require('axios');
  try {
    const login = await axios.post('http://localhost:3006/api/auth/login', {
      identifier: 'pushpa@gmail.com',
      password: 'password123'
    });

    const token = login.data.data.accessToken;
    const headers = { Authorization: `Bearer ${token}` };

    const childrenRes = await axios.get('http://localhost:3006/api/students-parents/parent-children', { headers });
    const child = childrenRes.data.data[0];
    console.log('Child:', child.name, 'ID:', child.id);

    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const absRes = await axios.post('http://localhost:3006/api/students-parents/absence', {
      student_id: child.id,
      absence_date: tomorrow,
      trip_type: 'morning',
      reason: 'Doctor Appointment'
    }, { headers });
    console.log('\n--- ABSENCE MARKED SUCCESS ---');
    console.log(JSON.stringify(absRes.data, null, 2));

    const histRes = await axios.get(`http://localhost:3006/api/students-parents/student-history/${child.id}`, { headers });
    console.log('\n--- STUDENT HISTORY SUCCESS ---');
    console.log(JSON.stringify(histRes.data, null, 2));

    server.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.response?.data || err.message);
    server.close();
    process.exit(1);
  }
});
