const db = require('../backend/config/db');
const StudentController = require('../backend/controllers/studentController');

async function testPushpaAPI() {
  try {
    const userRes = await db.query("SELECT id, role, email, phone FROM users WHERE email = 'pushpa@gmail.com'");
    const user = userRes.rows[0];
    console.log('Pushpa user:', user);

    const req = { user: { userId: user.id, role: 'parent' } };
    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(payload) {
        console.log(`\nAPI Response (${this.statusCode}):`, JSON.stringify(payload, null, 2));
      }
    };

    await StudentController.getParentChildren(req, res, (err) => console.error(err));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testPushpaAPI();
