const VehicleModel = require('../backend/models/vehicleModel');
const db = require('../backend/config/db');

async function testParentVehicles() {
  try {
    const userRes = await db.query("SELECT id, role, email, phone, org_id FROM users WHERE email = 'srikanth@gmail.com'");
    const user = userRes.rows[0];

    const result = await VehicleModel.findAll(user.org_id, 'parent', { userId: user.id });
    console.log(`\nVehicles visible to parent "${user.email}": (${result.pagination.total} total)`);
    console.log(result.vehicles.map(v => ({ id: v.id, name: v.name, plate: v.plate, imei: v.imei })));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

testParentVehicles();
