import React, { useState, useEffect } from 'react';
import {
  User, Phone, Mail, MapPin, Shield, Edit3, CheckCircle2,
  RefreshCw, Lock, Eye, EyeOff, Save, X
} from 'lucide-react';
import axiosInstance from '../../api/axios';

const ParentProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Profile form state
  const [form, setForm] = useState({
    name: '', phone: '', alternate_phone: '',
    address: '', emergency_contact_name: '', emergency_contact_phone: ''
  });

  // Password change state
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwSuccess, setPwSuccess] = useState('');
  const [pwError, setPwError] = useState('');
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/api/students-parents/parent-profile');
      if (res.data?.success) {
        const data = res.data.data;
        setProfile(data);
        setForm({
          name: data.parent_name || data.name || '',
          phone: data.parent_phone || data.phone || '',
          alternate_phone: data.alternate_phone || '',
          address: data.address || '',
          emergency_contact_name: data.emergency_contact_name || '',
          emergency_contact_phone: data.emergency_contact_phone || ''
        });
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg('');
      const res = await axiosInstance.put('/api/students-parents/parent-profile', form);
      if (res.data?.success) {
        setSuccessMsg('Profile updated successfully!');
        setEditing(false);
        fetchProfile();
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError(''); setPwSuccess('');
    if (pwForm.new_password !== pwForm.confirm_password) {
      return setPwError('New passwords do not match.');
    }
    if (pwForm.new_password.length < 6) {
      return setPwError('Password must be at least 6 characters.');
    }
    try {
      setPwSaving(true);
      const res = await axiosInstance.post('/api/auth/change-password', {
        currentPassword: pwForm.current_password,
        newPassword: pwForm.new_password
      });
      if (res.data?.success || res.status === 200) {
        setPwSuccess('Password changed successfully!');
        setPwForm({ current_password: '', new_password: '', confirm_password: '' });
        setTimeout(() => { setShowPasswordSection(false); setPwSuccess(''); }, 2500);
      }
    } catch (err) {
      setPwError(err.response?.data?.error || err.response?.data?.message || 'Failed to change password.');
    } finally {
      setPwSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', flexDirection: 'column', gap: '16px' }}>
        <RefreshCw className="animate-spin" size={36} color="#D4A017" />
        <div style={{ color: '#64748b', fontWeight: 600 }}>Loading profile...</div>
      </div>
    );
  }

  const inputStyle = (disabled) => ({
    width: '100%', padding: '10px 14px', borderRadius: '10px',
    border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'inherit',
    backgroundColor: disabled ? '#f8fafc' : 'white',
    color: disabled ? '#64748b' : '#1e293b',
    boxSizing: 'border-box'
  });

  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' };

  return (
    <div className="animate-fade-in" style={{ padding: '20px', backgroundColor: '#F8F9FC', minHeight: '100vh', margin: '-24px' }}>
      <div style={{ maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>

        {/* Header Card */}
        <div style={{
          background: 'linear-gradient(135deg, #1E2229 0%, #2B2B2B 100%)',
          borderRadius: '20px', padding: '22px 26px', color: 'white',
          boxShadow: '0 12px 28px rgba(0,0,0,0.18)', border: '1px solid rgba(212,160,23,0.25)',
          display: 'flex', alignItems: 'center', gap: '20px'
        }}>
          <div style={{
            width: '70px', height: '70px', borderRadius: '50%',
            backgroundColor: 'rgba(245,158,11,0.2)', border: '3px solid #F59E0B',
            color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '28px', fontWeight: 900, flexShrink: 0
          }}>
            {(profile?.parent_name || profile?.name || 'P').charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 4px', color: 'white' }}>
              {profile?.parent_name || profile?.name || 'Parent'}
            </h1>
            <div style={{ fontSize: '13px', color: '#F59E0B', fontWeight: 600 }}>{profile?.email || 'Parent Account'}</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
              Member since {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : '2024'}
            </div>
          </div>
          {!editing && (
            <button onClick={() => setEditing(true)} style={{ padding: '10px 18px', borderRadius: '12px', border: '1px solid rgba(245,158,11,0.4)', backgroundColor: 'rgba(245,158,11,0.12)', color: '#F59E0B', fontWeight: 800, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Edit3 size={15} /> Edit Profile
            </button>
          )}
        </div>

        {/* Success/Error Messages */}
        {successMsg && (
          <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '14px 20px', borderRadius: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #bbf7d0' }}>
            <CheckCircle2 size={18} /> {successMsg}
          </div>
        )}
        {errorMsg && (
          <div style={{ backgroundColor: '#fef2f2', color: '#991b1b', padding: '14px 20px', borderRadius: '14px', fontWeight: 700, border: '1px solid #fecaca' }}>
            ⚠️ {errorMsg}
          </div>
        )}

        {/* Profile Form */}
        <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '28px 32px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(212,160,23,0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={18} />
            </div>
            <h2 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: '#0f172a' }}>Personal Information</h2>
          </div>

          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} disabled={!editing} style={inputStyle(!editing)} />
              </div>
              <div>
                <label style={labelStyle}>Email Address</label>
                <input value={profile?.email || ''} disabled style={inputStyle(true)} />
              </div>
              <div>
                <label style={labelStyle}>Primary Phone</label>
                <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} disabled={!editing} style={inputStyle(!editing)} placeholder="+91 XXXXX XXXXX" />
              </div>
              <div>
                <label style={labelStyle}>Alternate Phone</label>
                <input value={form.alternate_phone} onChange={e => setForm(f => ({ ...f, alternate_phone: e.target.value }))} disabled={!editing} style={inputStyle(!editing)} placeholder="Optional alternate number" />
              </div>
            </div>

            <div style={{ marginTop: '18px' }}>
              <label style={labelStyle}>Home Address</label>
              <textarea value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} disabled={!editing} rows={2} style={{ ...inputStyle(!editing), resize: 'vertical' }} placeholder="Street, Area, City, PIN" />
            </div>

            {/* Emergency Contact */}
            <div style={{ marginTop: '24px', padding: '18px', backgroundColor: '#fff1f2', borderRadius: '14px', border: '1px solid #fecdd3' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Shield size={16} color="#e11d48" />
                <span style={{ fontWeight: 800, fontSize: '14px', color: '#9f1239' }}>Emergency Contact</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ ...labelStyle, color: '#9f1239' }}>Contact Name</label>
                  <input value={form.emergency_contact_name} onChange={e => setForm(f => ({ ...f, emergency_contact_name: e.target.value }))} disabled={!editing} style={inputStyle(!editing)} placeholder="e.g. Uncle Ramesh" />
                </div>
                <div>
                  <label style={{ ...labelStyle, color: '#9f1239' }}>Contact Phone</label>
                  <input value={form.emergency_contact_phone} onChange={e => setForm(f => ({ ...f, emergency_contact_phone: e.target.value }))} disabled={!editing} style={inputStyle(!editing)} placeholder="+91 XXXXX XXXXX" />
                </div>
              </div>
            </div>

            {editing && (
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => { setEditing(false); setErrorMsg(''); }} style={{ padding: '11px 24px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b' }}>
                  <X size={15} /> Cancel
                </button>
                <button type="submit" disabled={saving} style={{ padding: '11px 28px', borderRadius: '12px', border: 'none', backgroundColor: '#E5A93C', color: '#1E2229', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', boxShadow: '0 4px 16px rgba(229,169,60,0.3)' }}>
                  <Save size={15} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Change Password Card */}
        <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '28px 32px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showPasswordSection ? '24px' : 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Lock size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '16px', color: '#0f172a' }}>Change Password</div>
                <div style={{ fontSize: '12px', color: '#64748b' }}>Update your login password</div>
              </div>
            </div>
            <button onClick={() => { setShowPasswordSection(v => !v); setPwError(''); setPwSuccess(''); }} style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid #e2e8f0', backgroundColor: 'white', fontWeight: 700, fontSize: '13px', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={14} /> {showPasswordSection ? 'Cancel' : 'Change Password'}
            </button>
          </div>

          {showPasswordSection && (
            <form onSubmit={handlePasswordChange} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {pwSuccess && <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '12px 16px', borderRadius: '10px', fontWeight: 700 }}>✓ {pwSuccess}</div>}
              {pwError && <div style={{ backgroundColor: '#fef2f2', color: '#991b1b', padding: '12px 16px', borderRadius: '10px', fontWeight: 700 }}>⚠️ {pwError}</div>}

              {[
                { key: 'current_password', label: 'Current Password', showKey: 'current' },
                { key: 'new_password', label: 'New Password', showKey: 'new' },
                { key: 'confirm_password', label: 'Confirm New Password', showKey: 'confirm' }
              ].map(field => (
                <div key={field.key}>
                  <label style={labelStyle}>{field.label}</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPw[field.showKey] ? 'text' : 'password'}
                      value={pwForm[field.key]}
                      onChange={e => setPwForm(f => ({ ...f, [field.key]: e.target.value }))}
                      required
                      style={{ ...inputStyle(false), paddingRight: '44px' }}
                      placeholder="••••••••"
                    />
                    <button type="button" onClick={() => setShowPw(p => ({ ...p, [field.showKey]: !p[field.showKey] }))}
                      style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                      {showPw[field.showKey] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" disabled={pwSaving} style={{ padding: '11px 28px', borderRadius: '12px', border: 'none', backgroundColor: '#ef4444', color: 'white', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Lock size={14} /> {pwSaving ? 'Changing...' : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default ParentProfilePage;
