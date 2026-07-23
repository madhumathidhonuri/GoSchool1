const UserModel = require('../backend/models/userModel');
const bcrypt = require('bcryptjs');
const db = require('../backend/config/db');

async function testLogin() {
  console.log('Testing parent login with email "srikanth@gmail.com"...');
  const userByEmail = await UserModel.findByIdentifier('srikanth@gmail.com');
  console.log('User found by email:', userByEmail ? { id: userByEmail.id, email: userByEmail.email, role: userByEmail.role } : 'NOT FOUND');

  if (userByEmail) {
    const isMatch = await bcrypt.compare('password123', userByEmail.password);
    console.log('Password "password123" match:', isMatch);
  }

  console.log('\nTesting parent login with phone "9381778415"...');
  const userByPhone = await UserModel.findByIdentifier('9381778415');
  console.log('User found by phone:', userByPhone ? { id: userByPhone.id, email: userByPhone.email, phone: userByPhone.phone, role: userByPhone.role } : 'NOT FOUND');

  process.exit(0);
}

testLogin();
