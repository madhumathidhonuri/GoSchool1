const StudentController = require('../backend/controllers/studentController');
const jwt = require('jsonwebtoken');
const env = require('../backend/config/env');
const db = require('../backend/config/db');

async function testDirect() {
  try {
    const userRes = await db.query(`
      SELECT u.*, o.name as org_name, o.type as org_type
      FROM users u
      LEFT JOIN organizations o ON u.org_id = o.id
      WHERE u.email = 'pushpa@gmail.com'
    `);
    const user = userRes.rows[0];

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        orgId: user.org_id,
        orgType: user.org_type || 'super'
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );

    console.log('Token created successfully. Verifying...');
    const decoded = jwt.verify(token, env.JWT_SECRET);
    console.log('Decoded payload:', decoded);

    const req = { user: { userId: decoded.userId, role: decoded.role } };
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(payload) {
        console.log('\nController Response (200):');
        console.log(JSON.stringify(payload, null, 2));
      }
    };

    await StudentController.getParentChildren(req, res, (err) => console.error(err));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testDirect();
