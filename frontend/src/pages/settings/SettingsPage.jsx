import React, { useState, useEffect } from 'react';
import { Save, Loader } from 'lucide-react';
import axiosInstance from '../../api/axios';
const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    working_days: 'Monday to Friday',
    morning_shift_start: '06:30:00',
    evening_shift_start: '14:30:00',
    school_timings: '08:00 AM - 02:30 PM',
    speed_limit_kmh: 50,
    geofence_radius_m: 100,
    pickup_buffer_mins: 5,
    drop_buffer_mins: 5,
    sms_api_key: '',
    sms_sender_id: '',
    push_fcm_key: '',
    push_package_name: '',
    voice_ivr_url: '',
    voice_caller_id: ''
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/api/settings');
      if (res.data.success && res.data.data) {
        setSettings(prev => ({ ...prev, ...res.data.data }));
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await axiosInstance.put('/api/settings', settings);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading settings...</div>;
  }

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            System Settings & Controls
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Configure default operation parameters, shift timings, safety limits, and gateways.
          </p>
        </div>
        <button className="btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <Loader size={18} className="animate-spin" /> : <Save size={18} />} 
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Operational Timings */}
        <div className="premium-card bg-white p-6">
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
            Operational Timings & Shifts
          </h2>
          <div className="space-y-4">
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>School Working Days</label>
              <input type="text" name="working_days" value={settings.working_days || ''} onChange={handleChange} className="input-field" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Morning Shift Start</label>
                <input type="time" name="morning_shift_start" value={settings.morning_shift_start ? settings.morning_shift_start.substring(0,5) : ''} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Evening Shift Start</label>
                <input type="time" name="evening_shift_start" value={settings.evening_shift_start ? settings.evening_shift_start.substring(0,5) : ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>School Timings</label>
              <input type="text" name="school_timings" value={settings.school_timings || ''} onChange={handleChange} className="input-field" />
            </div>
          </div>
        </div>

        {/* Safety & Telematics Limits */}
        <div className="premium-card bg-white p-6">
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
            Safety & Telematics Rules
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Speed Limit (km/h)</label>
                <input type="number" name="speed_limit_kmh" value={settings.speed_limit_kmh || ''} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Geofence Radius (meters)</label>
                <input type="number" name="geofence_radius_m" value={settings.geofence_radius_m || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Pickup Buffer (mins)</label>
                <input type="number" name="pickup_buffer_mins" value={settings.pickup_buffer_mins || ''} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>Drop Buffer (mins)</label>
                <input type="number" name="drop_buffer_mins" value={settings.drop_buffer_mins || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>
        </div>

        {/* Gateway Configurations */}
        <div className="premium-card bg-white p-6 lg:col-span-2">
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
            Notification & Alerts Gateway
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>SMS Gateway</h3>
              <div className="space-y-3">
                <input type="text" name="sms_api_key" placeholder="SMS API Key" value={settings.sms_api_key || ''} onChange={handleChange} className="input-field" />
                <input type="text" name="sms_sender_id" placeholder="Sender ID" value={settings.sms_sender_id || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>Push Notifications</h3>
              <div className="space-y-3">
                <input type="text" name="push_fcm_key" placeholder="FCM Server Key" value={settings.push_fcm_key || ''} onChange={handleChange} className="input-field" />
                <input type="text" name="push_package_name" placeholder="App Package Name" value={settings.push_package_name || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>Voice Call Alerts</h3>
              <div className="space-y-3">
                <input type="text" name="voice_ivr_url" placeholder="IVR Gateway URL" value={settings.voice_ivr_url || ''} onChange={handleChange} className="input-field" />
                <input type="text" name="voice_caller_id" placeholder="Caller ID" value={settings.voice_caller_id || ''} onChange={handleChange} className="input-field" />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
