const db = require('../backend/config/db');

async function seedSubstituteBus() {
  try {
    // Find vehicle assigned to Dhonuri Madhumathi or srikanth
    const stRes = await db.query(
      `SELECT st.name, st.assigned_vehicle_id, v.name as vehicle_name 
       FROM students st 
       LEFT JOIN vehicles v ON st.assigned_vehicle_id = v.id 
       WHERE st.assigned_vehicle_id IS NOT NULL LIMIT 1`
    );

    if (stRes.rows.length === 0) {
      console.log('No student with assigned vehicle found.');
      process.exit(0);
    }

    const vehicleId = stRes.rows[0].assigned_vehicle_id;
    await db.query(
      `UPDATE vehicles 
       SET substitute_vehicle_name = 'Backup Bus #B-14',
           substitute_vehicle_plate = 'TS 09 AB 8842',
           is_substitute_active = true,
           substitute_reason = 'Regular Bus B-08 is undergoing scheduled maintenance & brake inspection today.'
       WHERE id = $1`,
      [vehicleId]
    );

    console.log(`[SEED] Activated Backup Bus B-14 for vehicle ID: ${vehicleId} (${stRes.rows[0].vehicle_name})`);
    process.exit(0);
  } catch (err) {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  }
}

seedSubstituteBus();
