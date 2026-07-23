const axios = require('axios');

async function testAbsenceAndHistory() {
  try {
    const baseURL = 'http://localhost:3001';
    console.log('1. Logging in as pushpa@gmail.com...');
    const login = await axios.post(`${baseURL}/api/auth/login`, {
      identifier: 'pushpa@gmail.com',
      password: 'password123'
    });
    const token = login.data.data.accessToken;
    const headers = { Authorization: `Bearer ${token}` };

    console.log('\n2. Fetching parent children...');
    const childrenRes = await axios.get(`${baseURL}/api/students-parents/parent-children`, { headers });
    const child = childrenRes.data.data[0];
    console.log('Found child:', child.name, 'ID:', child.id);

    console.log('\n3. Marking leave/absence for tomorrow...');
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const absRes = await axios.post(`${baseURL}/api/students-parents/absence`, {
      student_id: child.id,
      absence_date: tomorrow,
      trip_type: 'morning',
      reason: 'Doctor Appointment'
    }, { headers });
    console.log('Absence mark response:', absRes.data);

    console.log('\n4. Fetching 30-day commute history & absences...');
    const histRes = await axios.get(`${baseURL}/api/students-parents/student-history/${child.id}`, { headers });
    console.log('History Response Data:', JSON.stringify(histRes.data, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err.response?.data || err.message);
    process.exit(1);
  }
}

testAbsenceAndHistory();
