const VehicleModel = require('../backend/models/vehicleModel');
const db = require('../backend/config/db');

async function test() {
  try {
    console.log('Testing VehicleModel.findAll for principal...');
    const result = await VehicleModel.findAll(
      'a0000000-0000-0000-0000-000000000001',
      'principal',
      { userId: '782126e3-a745-4cd4-b1a4-7516f8e07ddb', page: 1, limit: 100 }
    );
    console.log('Result total:', result.pagination.total);
    console.log('Vehicles:', result.vehicles.map(v => ({ id: v.id, name: v.name, imei: v.imei, org_id: v.org_id })));
  } catch (err) {
    console.error(err);
  } finally {
    await db.end();
  }
}

test();
