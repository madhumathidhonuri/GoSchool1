const db = require('../config/db');

const SettingsController = {
  // GET /api/settings
  async getSettings(req, res, next) {
    try {
      const orgId = req.user.orgId;
      const result = await db.query(
        'SELECT * FROM organization_profiles WHERE organization_id = $1',
        [orgId]
      );
      
      let settings = result.rows[0];
      
      // If no profile exists yet, return default empty structure
      if (!settings) {
        settings = {};
      }
      
      res.status(200).json({ success: true, data: settings });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/settings
  async updateSettings(req, res, next) {
    try {
      const orgId = req.user.orgId;
      const {
        working_days,
        morning_shift_start,
        evening_shift_start,
        school_timings,
        speed_limit_kmh,
        geofence_radius_m,
        pickup_buffer_mins,
        drop_buffer_mins,
        sms_api_key,
        sms_sender_id,
        push_fcm_key,
        push_package_name,
        voice_ivr_url,
        voice_caller_id
      } = req.body;

      // Upsert into organization_profiles
      const query = `
        INSERT INTO organization_profiles (
          organization_id, working_days, morning_shift_start, evening_shift_start, school_timings,
          speed_limit_kmh, geofence_radius_m, pickup_buffer_mins, drop_buffer_mins,
          sms_api_key, sms_sender_id, push_fcm_key, push_package_name, voice_ivr_url, voice_caller_id
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        ON CONFLICT (organization_id) DO UPDATE SET
          working_days = EXCLUDED.working_days,
          morning_shift_start = EXCLUDED.morning_shift_start,
          evening_shift_start = EXCLUDED.evening_shift_start,
          school_timings = EXCLUDED.school_timings,
          speed_limit_kmh = EXCLUDED.speed_limit_kmh,
          geofence_radius_m = EXCLUDED.geofence_radius_m,
          pickup_buffer_mins = EXCLUDED.pickup_buffer_mins,
          drop_buffer_mins = EXCLUDED.drop_buffer_mins,
          sms_api_key = EXCLUDED.sms_api_key,
          sms_sender_id = EXCLUDED.sms_sender_id,
          push_fcm_key = EXCLUDED.push_fcm_key,
          push_package_name = EXCLUDED.push_package_name,
          voice_ivr_url = EXCLUDED.voice_ivr_url,
          voice_caller_id = EXCLUDED.voice_caller_id,
          updated_at = NOW()
        RETURNING *;
      `;

      const values = [
        orgId, working_days, morning_shift_start, evening_shift_start, school_timings,
        speed_limit_kmh, geofence_radius_m, pickup_buffer_mins, drop_buffer_mins,
        sms_api_key, sms_sender_id, push_fcm_key, push_package_name, voice_ivr_url, voice_caller_id
      ];

      const result = await db.query(query, values);
      
      res.status(200).json({ success: true, data: result.rows[0] });
    } catch (err) {
      next(err);
    }
  }
};

module.exports = SettingsController;
