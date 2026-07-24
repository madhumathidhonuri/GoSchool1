const axios = require('axios');

async function testParentAPIs() {
  try {
    // Login as parent
    const loginRes = await axios.post('http://localhost:3001/api/auth/login', {
      identifier: 'pushpa.parent@goschool.com',
      password: 'parent123'
    });

    const token = loginRes.data.data?.accessToken || loginRes.data.data?.token || loginRes.data.token;
    if (!token) { console.error('No token!', loginRes.data); process.exit(1); }

    const headers = { Authorization: `Bearer ${token}` };

    // Test parent profile
    const profileRes = await axios.get('http://localhost:3001/api/students-parents/parent-profile', { headers });
    console.log('[PROFILE]:', profileRes.data.success ? '✅ OK' : '❌ FAIL', profileRes.data.data?.name);

    // Test parent notifications
    const notifRes = await axios.get('http://localhost:3001/api/students-parents/parent-notifications', { headers });
    console.log('[NOTIFICATIONS]:', notifRes.data.success ? '✅ OK' : '❌ FAIL', `${notifRes.data.data?.length} events`);

    // Test parent complaints (GET)
    const compRes = await axios.get('http://localhost:3001/api/students-parents/parent-complaints', { headers });
    console.log('[COMPLAINTS GET]:', compRes.data.success ? '✅ OK' : '❌ FAIL', `${compRes.data.data?.length} complaints`);

    // Test submit complaint
    const newComp = await axios.post('http://localhost:3001/api/students-parents/parent-complaints', {
      category: 'Bus Delay',
      subject: 'Bus was 30 minutes late today',
      description: 'The morning bus was 30 minutes late on July 24, 2026. Children were waiting in the sun with no notice given to parents.'
    }, { headers });
    console.log('[SUBMIT COMPLAINT]:', newComp.data.success ? '✅ OK' : '❌ FAIL');

    // Test parent children (check new fields)
    const childrenRes = await axios.get('http://localhost:3001/api/students-parents/parent-children', { headers });
    const child = childrenRes.data.data?.[0];
    console.log('[CHILDREN - NEW FIELDS]:',
      child ? `✅ trip_status=${child.trip_status} | absent_count=${child.monthly_absent_count} | present_count=${child.monthly_present_count}` : '❌ No child data'
    );

    process.exit(0);
  } catch (err) {
    console.error('[ERROR]', err.response?.data || err.message);
    process.exit(1);
  }
}

testParentAPIs();
