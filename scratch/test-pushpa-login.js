const UserModel = require('../backend/models/userModel');
const bcrypt = require('bcryptjs');

async function testPushpaLogin() {
  console.log('Testing login for pushpa@gmail.com...');
  const user1 = await UserModel.findByIdentifier('pushpa@gmail.com');
  console.log('Found by email:', user1 ? { id: user1.id, email: user1.email, role: user1.role } : 'NOT FOUND');
  if (user1) {
    const match = await bcrypt.compare('password123', user1.password);
    console.log('password123 match:', match);
  }

  console.log('\nTesting login for phone 9951493079...');
  const user2 = await UserModel.findByIdentifier('9951493079');
  console.log('Found by phone:', user2 ? { id: user2.id, email: user2.email, phone: user2.phone, role: user2.role } : 'NOT FOUND');

  process.exit(0);
}

testPushpaLogin();
