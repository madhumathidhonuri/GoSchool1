const axios = require('axios');
async function test() {
  try {
    // 1. Login as admin
    const loginRes = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'admin@fueltracks.in',
      password: 'password123'
    });
    const token = loginRes.data.token;
    console.log('Logged in, token:', token.substring(0,20));

    // 2. Create Vehicle
    const payload = {
      imei: '888888888888888',
      name: 'Test 2',
      plate: '',
      model: '',
      driverName: '',
      driverPhone: '',
      orgId: 'a0000000-0000-0000-0000-000000000001',
      serverName: '',
      gpsSimNo: '',
      deviceVersion: '',
      timezone: 'UTC',
      apn: '',
      licenceIssuedDate: '',
      licenceExpireDate: '',
      metadata: {}
    };

    const res = await axios.post('http://localhost:5000/api/vehicles', payload, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Success:', res.data);
  } catch(e) {
    console.error('Error:', e.response ? e.response.status : e.message);
    if (e.response && e.response.data) console.error(e.response.data);
  }
}
test();
