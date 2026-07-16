import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Loader2, AlertTriangle, CheckCircle, User } from 'lucide-react';
import axiosInstance from '../../api/axios';

const inputBaseStyle = {
  width: '100%', padding: '12px 16px', borderRadius: '10px',
  border: '1px solid #E2E8F0', fontSize: '14px', outline: 'none',
  color: '#111827', background: '#F8FAFC', boxSizing: 'border-box',
  transition: 'all 0.2s ease', fontFamily: 'Inter, sans-serif'
};

const labelStyle = {
  display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '8px'
};

const InputField = ({ label, type = "text", value, onChange, disabled, placeholder }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      style={{
        ...inputBaseStyle,
        background: disabled ? '#F1F5F9' : '#F8FAFC',
        opacity: disabled ? 0.7 : 1,
        cursor: disabled ? 'not-allowed' : 'text'
      }}
    />
  </div>
);

const EditAttendantPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    name: '', phone: '', status: 'Active', assigned_vehicle_id: ''
  });
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    // Fetch buses for assignment dropdown
    axiosInstance.get('/api/vehicles')
      .then(res => {
        if (res.data && res.data.success) setBuses(res.data.data);
      })
      .catch(err => console.error(err));

    // Fetch all attendants and find the one by ID
    axiosInstance.get('/api/drivers-attendants/attendants')
      .then(res => {
        if (res.data && res.data.success) {
          const attendant = res.data.data.find(d => d.id === parseInt(id));
          if (attendant) {
            setForm({
              name: attendant.name || '',
              phone: attendant.phone || '',
              status: attendant.status || 'Active',
              assigned_vehicle_id: attendant.assigned_vehicle_id || ''
            });
          } else {
            setError('Attendant not found.');
          }
        }
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load attendant details.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const updateField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!form.name || form.name.trim() === '') {
      setError('Attendant Name is mandatory.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setError(''); setSuccess('');
    try {
      await axiosInstance.put(`/api/drivers-attendants/attendants/${id}`, form);
      setSuccess('Attendant details updated successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => navigate('/attendants'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update attendant');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading attendant details...</div>;
  }

  return (
    <div style={{ background: '#EEF5F8', minHeight: '100%', paddingBottom: '64px', boxSizing: 'border-box' }}>
      <div className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 p-4 sm:px-10 sm:py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 sm:gap-5 w-full sm:w-auto">
          <button
            onClick={() => navigate('/attendants')}
            style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FFFFFF', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569' }}
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-semibold mb-1">
              Attendants / Edit Attendant
            </div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 m-0 tracking-tight truncate">
              Edit Attendant
            </h1>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
          <button
            onClick={handleSave} disabled={submitting}
            style={{ padding: '12px 32px', borderRadius: '12px', background: '#f97316', border: 'none', color: '#FFFFFF', fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', cursor: submitting ? 'not-allowed' : 'pointer' }}
          >
            {submitting ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
            Save Changes
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-10 max-w-[1000px] mx-auto">
        {error && (
          <div style={{ padding: '16px 20px', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px', color: '#DC2626', marginBottom: '32px' }}>
            <AlertTriangle size={24} />
            <div style={{ fontSize: '15px', fontWeight: 600 }}>{error}</div>
          </div>
        )}
        {success && (
          <div style={{ padding: '16px 20px', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px', color: '#059669', marginBottom: '32px' }}>
            <CheckCircle size={24} />
            <div style={{ fontSize: '15px', fontWeight: 600 }}>{success}</div>
          </div>
        )}

        <div style={{ background: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 4px 20px -2px rgba(0,0,0,0.03)', overflow: 'hidden', marginBottom: '32px' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #F1F5F9', display: 'flex', alignItems: 'center', gap: '12px', background: '#FAFAFA' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#EEF5F8', color: '#f97316', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <User size={18} />
            </div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#111827', margin: 0 }}>Attendant Information</h2>
          </div>
          <div className="p-4 sm:p-8" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
            <InputField label="Attendant Name *" value={form.name} onChange={e => updateField('name', e.target.value)} placeholder="Full Name" />
            <InputField label="Phone Number" value={form.phone} onChange={e => updateField('phone', e.target.value)} placeholder="e.g. +91 9876543210" />
            
            <div>
              <label style={labelStyle}>Assigned Bus</label>
              <select
                value={form.assigned_vehicle_id}
                onChange={e => updateField('assigned_vehicle_id', e.target.value)}
                style={inputBaseStyle}
              >
                <option value="">-- No Bus Assigned --</option>
                {buses.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.plate || b.plate_number})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label style={labelStyle}>Status</label>
              <select
                value={form.status}
                onChange={e => updateField('status', e.target.value)}
                style={inputBaseStyle}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditAttendantPage;
