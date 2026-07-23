const db = require('../backend/config/db');
const VehicleController = require('../backend/controllers/vehicleController');

async function testPushpaVehiclesAPI() {
  try {
    const userRes = await db.query("SELECT id, role, email, phone, org_id FROM users WHERE email = 'pushpa@gmail.com'");
    const user = userRes.rows[0];
    console.log('Pushpa user:', user);

    const req = {
      user: { userId: user.id, role: 'parent', orgId: user.org_id },
      query: {}
    };

    const res = {
      statusCode: 200,
      status(code) { this.statusCode = code; return this; },
      json(payload) {
        console.log(`\nAPI Response (${this.statusCode}):`);
        console.log(`Total vehicles returned: ${payload.data ? payload.data.length : 0}`);
        if (payload.data) {
          console.log(payload.data.map(v => ({ id: v.id, name: v.name, plate: v.plate, imei: v.imei })));
        }
      }
    };

    await VehicleController.getAllVehicles(req, res, (err) => console.error(err));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testPushpaVehiclesAPI();
