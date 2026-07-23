const db = require('../backend/config/db');
const StudentController = require('../backend/controllers/studentController');

async function testParentChildrenAPI() {
  try {
    // Find parent user 'srikanth@gmail.com'
    const userRes = await db.query("SELECT id, role, email FROM users WHERE email = 'srikanth@gmail.com'");
    if (userRes.rows.length === 0) {
      console.log('Parent user not found.');
      process.exit(1);
    }

    const user = userRes.rows[0];
    console.log('Found user:', user);

    const req = { user: { userId: user.id, role: 'parent' } };
    const res = {
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(payload) {
        console.log(`\nAPI Response (${this.statusCode}):`, JSON.stringify(payload, null, 2));
      }
    };

    await StudentController.getParentChildren(req, res, (err) => console.error('Error:', err));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testParentChildrenAPI();
