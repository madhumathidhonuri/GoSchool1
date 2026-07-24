import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, User, Bell, Phone, MessageSquare, Users, Lock, Eye, EyeOff, Key } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { useParams, useNavigate } from 'react-router-dom';

const AddParentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [studentsList, setStudentsList] = useState([]);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    notify_sms: false,
    notify_whatsapp: false,
    notify_call: false,
    notify_push: true, // Default true
    student_ids: []
  });

  useEffect(() => {
    // Fetch all students to populate dropdown
    axiosInstance.get('/api/students-parents/students')
      .then(res => {
        if (res.data.success) {
          setStudentsList(res.data.data);
        }
      })
      .catch(err => console.error("Failed to fetch students", err));

    if (id) {
      // Edit mode, fetch parent
      axiosInstance.get(`/api/students-parents/parents/${id}`)
        .then(res => {
          if (res.data.success) {
            const p = res.data.data;
            const pref = p.notification_preference || '';
            setFormData({
              name: p.name || '',
              phone: p.phone || '',
              email: p.email || '',
              password: '',
              notify_sms: pref.includes('SMS'),
              notify_whatsapp: pref.includes('WhatsApp'),
              notify_call: pref.includes('Voice'),
              notify_push: pref.includes('Push'),
              student_ids: p.student_ids || []
            });
          }
        })
        .catch(err => console.error("Failed to fetch parent", err));
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const togglePermission = (field) => {
    setFormData(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleStudentSelect = (studentId) => {
    setFormData(prev => {
      const current = prev.student_ids;
      if (current.includes(studentId)) {
        return { ...prev, student_ids: current.filter(id => id !== studentId) };
      } else {
        return { ...prev, student_ids: [...current, studentId] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      alert("Name and Phone are required.");
      return;
    }

    try {
      setLoading(true);
      // Construct notification_preference string
      const prefs = [];
      if (formData.notify_push) prefs.push('Push');
      if (formData.notify_sms) prefs.push('SMS');
      if (formData.notify_call) prefs.push('Voice');
      if (formData.notify_whatsapp) prefs.push('WhatsApp');

      const payload = {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        notification_preference: prefs.length > 0 ? prefs.join(', ') : 'None',
        student_ids: formData.student_ids
      };

      let res;
      if (id) {
        res = await axiosInstance.put(`/api/students-parents/parents/${id}`, payload);
      } else {
        res = await axiosInstance.post('/api/students-parents/parents', payload);
      }

      if (res.data.success) {
        navigate('/parents');
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to save parent.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px', backgroundColor: '#F8F9FC', minHeight: '100vh', margin: '-24px', padding: '24px' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, letterSpacing: '0.02em' }}>
              Dashboard / Parents / <span style={{ color: '#0f172a', fontWeight: 600 }}>{id ? 'Edit Parent' : 'Add Parent'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button onClick={() => navigate('/parents')} style={{ padding: '8px', border: '1px solid #e2e8f0', background: 'white', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ArrowLeft size={20} color="#475569" />
              </button>
              <h1 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: '#0f172a' }}>{id ? 'Edit Parent' : 'Add New Parent'}</h1>
            </div>
          </div>
          
          <div>
            <button onClick={handleSubmit} disabled={loading} className="btn-primary" style={{ display: 'flex', gap: '8px', alignItems: 'center', borderRadius: '10px', padding: '10px 20px' }}>
              <Save size={18} /> {loading ? 'Saving...' : 'Save Parent'}
            </button>
          </div>
        </div>

        {/* Form Container */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Section 1: Basic Info */}
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
                <User size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px 0', color: '#1e293b' }}>Personal Information</h2>
                <div style={{ fontSize: '14px', color: '#64748b' }}>Basic contact details for the parent or guardian</div>
              </div>
            </div>
            <div style={{ width: '100%', height: '1px', backgroundColor: '#f1f5f9', marginBottom: '24px' }} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} placeholder="e.g. John Doe" required />
              </div>
              <div className="form-group">
                <label className="form-label">Primary Phone *</label>
                <input type="tel" name="phone" className="input-field" value={formData.phone} onChange={handleChange} placeholder="e.g. +1 234 567 8900" required />
              </div>
            </div>
          </div>

          {/* Section: Parent Login Credentials */}
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', border: '2px solid #e0e7ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4f46e5' }}>
                <Key size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px 0', color: '#1e293b' }}>Parent Login Credentials</h2>
                <div style={{ fontSize: '14px', color: '#64748b' }}>Set up the portal login details so the parent can log in to track their children</div>
              </div>
            </div>
            <div style={{ width: '100%', height: '1px', backgroundColor: '#f1f5f9', marginBottom: '24px' }} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="form-group">
                <label className="form-label">Email / Login Username *</label>
                <input 
                  type="email" 
                  name="email" 
                  className="input-field" 
                  value={formData.email} 
                  onChange={handleChange} 
                  placeholder="e.g. parent@example.com" 
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">{id ? 'New Password (optional)' : 'Account Password *'}</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    name="password" 
                    className="input-field" 
                    style={{ paddingRight: '40px' }}
                    value={formData.password} 
                    onChange={handleChange} 
                    placeholder={id ? "••••••••" : "e.g. ParentPass123"} 
                    required={!id}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Section 1.5: Linked Children */}
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#f0fdf4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16a34a' }}>
                <Users size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px 0', color: '#1e293b' }}>Linked Children</h2>
                <div style={{ fontSize: '14px', color: '#64748b' }}>Select all students that belong to this parent.</div>
              </div>
            </div>
            <div style={{ width: '100%', height: '1px', backgroundColor: '#f1f5f9', marginBottom: '24px' }} />
            
            <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '12px' }}>
              {studentsList.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: '14px', fontStyle: 'italic' }}>No students available to link.</div>
              ) : (
                studentsList.map(s => {
                  const isSelected = formData.student_ids.includes(s.id);
                  return (
                    <div 
                      key={s.id} 
                      onClick={() => handleStudentSelect(s.id)}
                      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px', borderRadius: '12px', border: isSelected ? '2px solid #16a34a' : '1px solid #e2e8f0', backgroundColor: isSelected ? '#f0fdf4' : 'white', cursor: 'pointer', transition: 'all 0.2s' }}
                    >
                      <div style={{ width: '24px', height: '24px', borderRadius: '6px', border: isSelected ? 'none' : '2px solid #cbd5e1', backgroundColor: isSelected ? '#16a34a' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {isSelected && <div style={{ color: 'white' }}>✓</div>}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: isSelected ? '#166534' : '#1e293b' }}>{s.first_name || s.name} {s.last_name || ''}</div>
                        <div style={{ fontSize: '13px', color: '#64748b' }}>Class: {s.class || 'N/A'} • Admission: {s.admission_number || 'N/A'}</div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Section 2: Notification Preferences */}
          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#fffbeb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                <Bell size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 4px 0', color: '#1e293b' }}>Notification Permissions</h2>
                <div style={{ fontSize: '14px', color: '#64748b' }}>Configure how the school is allowed to contact this parent</div>
              </div>
            </div>
            <div style={{ width: '100%', height: '1px', backgroundColor: '#f1f5f9', marginBottom: '24px' }} />
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              {/* Permission Toggle Template */}
              <div onClick={() => togglePermission('notify_push')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '12px', border: formData.notify_push ? '2px solid #3b82f6' : '1px solid #e2e8f0', backgroundColor: formData.notify_push ? '#eff6ff' : 'white', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <Bell size={20} color={formData.notify_push ? '#3b82f6' : '#64748b'} />
                  <div>
                    <div style={{ fontWeight: 600, color: formData.notify_push ? '#1e293b' : '#475569' }}>App Push Notifications</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>Receive instant alerts via the mobile app</div>
                  </div>
                </div>
                <div style={{ width: '44px', height: '24px', borderRadius: '12px', backgroundColor: formData.notify_push ? '#3b82f6' : '#cbd5e1', position: 'relative', transition: 'background-color 0.2s' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'white', position: 'absolute', top: '2px', left: formData.notify_push ? '22px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }} />
                </div>
              </div>

              <div onClick={() => togglePermission('notify_sms')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '12px', border: formData.notify_sms ? '2px solid #3b82f6' : '1px solid #e2e8f0', backgroundColor: formData.notify_sms ? '#eff6ff' : 'white', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <MessageSquare size={20} color={formData.notify_sms ? '#3b82f6' : '#64748b'} />
                  <div>
                    <div style={{ fontWeight: 600, color: formData.notify_sms ? '#1e293b' : '#475569' }}>SMS Messages</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>Standard text messages for important updates</div>
                  </div>
                </div>
                <div style={{ width: '44px', height: '24px', borderRadius: '12px', backgroundColor: formData.notify_sms ? '#3b82f6' : '#cbd5e1', position: 'relative', transition: 'background-color 0.2s' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'white', position: 'absolute', top: '2px', left: formData.notify_sms ? '22px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }} />
                </div>
              </div>

              <div onClick={() => togglePermission('notify_whatsapp')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '12px', border: formData.notify_whatsapp ? '2px solid #10b981' : '1px solid #e2e8f0', backgroundColor: formData.notify_whatsapp ? '#ecfdf5' : 'white', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <MessageSquare size={20} color={formData.notify_whatsapp ? '#10b981' : '#64748b'} />
                  <div>
                    <div style={{ fontWeight: 600, color: formData.notify_whatsapp ? '#1e293b' : '#475569' }}>WhatsApp Messages</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>Automated updates sent directly to WhatsApp</div>
                  </div>
                </div>
                <div style={{ width: '44px', height: '24px', borderRadius: '12px', backgroundColor: formData.notify_whatsapp ? '#10b981' : '#cbd5e1', position: 'relative', transition: 'background-color 0.2s' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'white', position: 'absolute', top: '2px', left: formData.notify_whatsapp ? '22px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }} />
                </div>
              </div>

              <div onClick={() => togglePermission('notify_call')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderRadius: '12px', border: formData.notify_call ? '2px solid #8b5cf6' : '1px solid #e2e8f0', backgroundColor: formData.notify_call ? '#f5f3ff' : 'white', cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <Phone size={20} color={formData.notify_call ? '#8b5cf6' : '#64748b'} />
                  <div>
                    <div style={{ fontWeight: 600, color: formData.notify_call ? '#1e293b' : '#475569' }}>Automated Voice Calls</div>
                    <div style={{ fontSize: '13px', color: '#64748b' }}>Robo-calls for critical alerts (e.g. Bus breakdown)</div>
                  </div>
                </div>
                <div style={{ width: '44px', height: '24px', borderRadius: '12px', backgroundColor: formData.notify_call ? '#8b5cf6' : '#cbd5e1', position: 'relative', transition: 'background-color 0.2s' }}>
                  <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'white', position: 'absolute', top: '2px', left: formData.notify_call ? '22px' : '2px', transition: 'left 0.2s', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }} />
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddParentPage;
