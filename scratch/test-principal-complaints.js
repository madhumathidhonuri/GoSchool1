const axios = require('axios');

async function testPrincipalFlow() {
  try {
    console.log('1. Logging in as Principal (ashalatha@gmail.com)...');
    const loginRes = await axios.post('http://localhost:3001/api/auth/login', {
      identifier: 'ashalatha@gmail.com',
      password: '123456'
    });

    const token = loginRes.data?.data?.accessToken;
    console.log('✅ Logged in successfully as Principal. Role:', loginRes.data?.data?.user?.role);

    const headers = { Authorization: `Bearer ${token}` };

    console.log('\n2. Fetching Admin Parent Complaints...');
    const complaintsRes = await axios.get('http://localhost:3001/api/students-parents/admin/parent-complaints', { headers });

    console.log('✅ GET /admin/parent-complaints status:', complaintsRes.status, 'Total complaints:', complaintsRes.data?.data?.length);

    if (complaintsRes.data?.data?.length > 0) {
      const firstComp = complaintsRes.data.data[0];
      console.log('Sample Complaint:', firstComp);

      console.log(`\n3. Updating Complaint Status for ID: ${firstComp.id}...`);
      const updateRes = await axios.put(
        `http://localhost:3001/api/students-parents/admin/parent-complaints/${firstComp.id}`,
        {
          status: 'Resolved',
          admin_response: 'Action taken. School administration has contacted the transport manager.'
        },
        { headers }
      );

      console.log('✅ PUT /admin/parent-complaints update success:', updateRes.data?.success, 'Message:', updateRes.data?.message);
    } else {
      console.log('No existing complaints found to update.');
    }

  } catch (err) {
    console.error('❌ Test failed:', err.response?.data || err.message);
  }
}

testPrincipalFlow();
