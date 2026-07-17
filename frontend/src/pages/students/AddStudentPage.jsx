import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Save, Upload, User, GraduationCap, Users, Bus, HeartPulse, CreditCard, FileText } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { useNavigate, useParams } from 'react-router-dom';

const STEPS = [
  { id: 1, name: 'Personal', icon: <User size={18} /> },
  { id: 2, name: 'Academic', icon: <GraduationCap size={18} /> },
  { id: 3, name: 'Parent', icon: <Users size={18} /> },
  { id: 4, name: 'Transport', icon: <Bus size={18} /> },
  { id: 5, name: 'Emergency', icon: <HeartPulse size={18} /> },
  { id: 6, name: 'RFID', icon: <CreditCard size={18} /> },
  { id: 7, name: 'Documents', icon: <FileText size={18} /> }
];

const AddStudentPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const photoInputRef = useRef(null);
  const docInputRef = useRef(null);
  
  // Lookups
  const [schools, setSchools] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [stops, setStops] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [formData, setFormData] = useState({
    name: '', middle_name: '', last_name: '', admission_number: '', roll_number: '', date_of_birth: '', gender: '', blood_group: '', aadhaar_number: '', photo_url: '',
    school_id: '', academic_year: '', class: '', section: '', house: '', shift: '', admission_date: '',
    father_name: '', mother_name: '', guardian_name: '', relationship: '', parent_name: '', parent_phone: '', secondary_mobile: '', whatsapp_number: '', email: '', address_line: '', city: '', state: '', pin_code: '',
    transport_required: false, assigned_route_id: '', assigned_vehicle_id: '', pickup_stop_id: '', drop_stop_id: '', seat_number: '',
    emergency_contact_name: '', emergency_mobile: '', alternate_emergency_contact: '', medical_conditions: '', allergies: '', special_needs: '', doctor_name: '', doctor_contact: '',
    rfid_card: '', rfid_issue_date: '', attendance_enabled: true, parent_notification_enabled: true, status: 'Active',
    documents: []
  });

  useEffect(() => {
    // Fetch lookups
    Promise.all([
      axiosInstance.get('/api/schools'),
      axiosInstance.get('/api/routes-stops/routes'),
      axiosInstance.get('/api/vehicles')
    ]).then(([schRes, rouRes, vehRes]) => {
      if (schRes.data.success) setSchools(schRes.data.data);
      if (rouRes.data.success) setRoutes(rouRes.data.data);
      if (vehRes.data.success) setVehicles(vehRes.data.data);
    }).catch(err => console.error(err));

    if (id) {
      axiosInstance.get(`/api/students-parents/students/${id}`)
        .then(res => {
          if (res.data.success) {
            const s = res.data.data;
            setFormData(prev => ({ ...prev, ...s, admission_date: s.admission_date ? s.admission_date.substring(0, 10) : '', date_of_birth: s.date_of_birth ? s.date_of_birth.substring(0, 10) : '' }));
          }
        })
        .catch(err => console.error("Failed to fetch student", err));
    }
  }, [id]);

  useEffect(() => {
    if (formData.assigned_route_id) {
      axiosInstance.get(`/api/routes-stops/stops?route_id=${formData.assigned_route_id}`)
        .then(res => {
          if (res.data.success) setStops(res.data.data);
        }).catch(console.error);
    } else {
      setStops([]);
    }
  }, [formData.assigned_route_id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    const data = new FormData();
    data.append('file', file);

    try {
      setLoading(true);
      const res = await axiosInstance.post('/api/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        if (field === 'photo_url') {
          setFormData(prev => ({ ...prev, photo_url: res.data.url }));
        } else if (field === 'documents') {
          setFormData(prev => ({
            ...prev,
            documents: [...prev.documents, { name: file.name, url: res.data.url }]
          }));
        }
      }
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      // Construct final parent_name from father/mother if empty
      const payload = { ...formData };
      if (!payload.parent_name) payload.parent_name = payload.father_name || payload.mother_name || payload.guardian_name;
      
      if (id) {
        await axiosInstance.put(`/api/students-parents/students/${id}`, payload);
        alert('Student updated successfully!');
      } else {
        await axiosInstance.post('/api/students-parents/students', payload);
        alert('Student registered successfully!');
      }
      navigate('/students');
    } catch (err) {
      console.error(err);
      const errorMessage = err.response?.data?.error || err.message || 'Unknown error';
      alert('Failed to register student: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch(currentStep) {
      case 1:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '10px' }}>
              <div style={{ width: '80px', height: '80px', minWidth: '80px', minHeight: '80px', flexShrink: 0, borderRadius: '50%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--border-color)', overflow: 'hidden' }}>
                {formData.photo_url ? (
                  <img src={formData.photo_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                ) : (
                  <Upload size={24} color="var(--text-secondary)" />
                )}
              </div>
              <div>
                <label className="btn-ghost" style={{ cursor: 'pointer', display: 'inline-block' }}>
                  Upload Photo
                  <input 
                    type="file" 
                    style={{ display: 'none' }} 
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'photo_url')} 
                  />
                </label>
              </div>
            </div>
            <div><label className="input-label">First Name *</label><input className="input-field" name="name" value={formData.name} onChange={handleChange} required /></div>
            <div><label className="input-label">Middle Name</label><input className="input-field" name="middle_name" value={formData.middle_name} onChange={handleChange} /></div>
            <div><label className="input-label">Last Name *</label><input className="input-field" name="last_name" value={formData.last_name} onChange={handleChange} required /></div>
            <div><label className="input-label">Admission Number *</label><input className="input-field" name="admission_number" value={formData.admission_number} onChange={handleChange} required /></div>
            <div><label className="input-label">Date of Birth</label><input className="input-field" type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} /></div>
            <div><label className="input-label">Gender</label><select className="input-field" name="gender" value={formData.gender} onChange={handleChange}><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option></select></div>
            <div><label className="input-label">Blood Group</label><input className="input-field" name="blood_group" value={formData.blood_group} onChange={handleChange} /></div>
            <div><label className="input-label">Aadhaar Number</label><input className="input-field" name="aadhaar_number" value={formData.aadhaar_number} onChange={handleChange} /></div>
          </div>
        );
      case 2:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div><label className="input-label">School *</label><select className="input-field" name="school_id" value={formData.school_id} onChange={handleChange}><option value="">Select School</option>{schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
            <div><label className="input-label">Academic Year</label><input className="input-field" name="academic_year" value={formData.academic_year} onChange={handleChange} placeholder="e.g. 2026-2027" /></div>
            <div><label className="input-label">Class</label><input className="input-field" name="class" value={formData.class} onChange={handleChange} /></div>
            <div><label className="input-label">Section</label><input className="input-field" name="section" value={formData.section} onChange={handleChange} /></div>
            <div><label className="input-label">House</label><input className="input-field" name="house" value={formData.house} onChange={handleChange} /></div>
            <div><label className="input-label">Admission Date</label><input className="input-field" type="date" name="admission_date" value={formData.admission_date} onChange={handleChange} /></div>
          </div>
        );
      case 3:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div><label className="input-label">Father Name</label><input className="input-field" name="father_name" value={formData.father_name} onChange={handleChange} /></div>
            <div><label className="input-label">Mother Name</label><input className="input-field" name="mother_name" value={formData.mother_name} onChange={handleChange} /></div>
            <div><label className="input-label">Primary Mobile *</label><input className="input-field" name="parent_phone" value={formData.parent_phone} onChange={handleChange} required /></div>
            <div><label className="input-label">Secondary Mobile</label><input className="input-field" name="secondary_mobile" value={formData.secondary_mobile} onChange={handleChange} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label className="input-label">Address</label><input className="input-field" name="address_line" value={formData.address_line} onChange={handleChange} /></div>
            <div><label className="input-label">City</label><input className="input-field" name="city" value={formData.city} onChange={handleChange} /></div>
            <div><label className="input-label">State</label><input className="input-field" name="state" value={formData.state} onChange={handleChange} /></div>
          </div>
        );
      case 4:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <input type="checkbox" name="transport_required" checked={formData.transport_required} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary-color)' }} />
              <label style={{ fontWeight: 600 }}>Transport Required</label>
            </div>
            
            {formData.transport_required && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '20px', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                <div><label className="input-label">Assigned Route *</label><select className="input-field" name="assigned_route_id" value={formData.assigned_route_id} onChange={handleChange}><option value="">Select Route</option>{routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
                <div><label className="input-label">Assigned Bus</label><select className="input-field" name="assigned_vehicle_id" value={formData.assigned_vehicle_id} onChange={handleChange}><option value="">Select Bus</option>{vehicles.map(v => <option key={v.id} value={v.id}>{v.plate || v.name}</option>)}</select></div>
                <div><label className="input-label">Pickup Stop</label><select className="input-field" name="pickup_stop_id" value={formData.pickup_stop_id} onChange={handleChange}><option value="">Select Stop</option>{stops.filter(s => s.pickup_drop !== 'Drop').map(s => <option key={s.id} value={s.id}>{s.name} ({s.morning_arrival_time?.substring(0,5)})</option>)}</select></div>
                <div><label className="input-label">Drop Stop</label><select className="input-field" name="drop_stop_id" value={formData.drop_stop_id} onChange={handleChange}><option value="">Select Stop</option>{stops.filter(s => s.pickup_drop !== 'Pickup').map(s => <option key={s.id} value={s.id}>{s.name} ({s.evening_arrival_time?.substring(0,5)})</option>)}</select></div>
              </div>
            )}
          </div>
        );
      case 5:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div><label className="input-label">Emergency Contact Name</label><input className="input-field" name="emergency_contact_name" value={formData.emergency_contact_name} onChange={handleChange} /></div>
            <div><label className="input-label">Emergency Mobile</label><input className="input-field" name="emergency_mobile" value={formData.emergency_mobile} onChange={handleChange} /></div>
            <div style={{ gridColumn: '1 / -1' }}><label className="input-label">Medical Conditions</label><textarea className="input-field" name="medical_conditions" value={formData.medical_conditions} onChange={handleChange} rows={2}></textarea></div>
            <div style={{ gridColumn: '1 / -1' }}><label className="input-label">Allergies</label><textarea className="input-field" name="allergies" value={formData.allergies} onChange={handleChange} rows={2}></textarea></div>
          </div>
        );
      case 6:
        return (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div><label className="input-label">RFID Card Number</label><input className="input-field" name="rfid_card" value={formData.rfid_card} onChange={handleChange} /></div>
            <div><label className="input-label">RFID Issue Date</label><input className="input-field" type="date" name="rfid_issue_date" value={formData.rfid_issue_date} onChange={handleChange} /></div>
            
            <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" name="attendance_enabled" checked={formData.attendance_enabled} onChange={handleChange} style={{ width: '16px', height: '16px', accentColor: 'var(--primary-color)' }} />
                <label>Attendance Enabled</label>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" name="parent_notification_enabled" checked={formData.parent_notification_enabled} onChange={handleChange} style={{ width: '16px', height: '16px', accentColor: 'var(--primary-color)' }} />
                <label>Parent Notifications Enabled</label>
              </div>
            </div>
          </div>
        );
      case 7:
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ padding: '40px', border: '2px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center', backgroundColor: '#fafafa' }}>
              <Upload size={32} color="var(--text-secondary)" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontWeight: 600, marginBottom: '4px' }}>Upload Documents</p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>Supported: PDF, JPG, PNG (Max 5MB)</p>
              <label className="btn-ghost" style={{ cursor: 'pointer', display: 'inline-block' }}>
                Browse Files
                <input 
                  type="file" 
                  style={{ display: 'none' }} 
                  onChange={(e) => handleFileUpload(e, 'documents')} 
                />
              </label>
            </div>
            
            {formData.documents.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Uploaded Documents:</h4>
                {formData.documents.map((doc, idx) => (
                  <div key={idx} style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between' }}>
                    <span>{doc.name}</span>
                    <a href={doc.url} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-color)' }}>View</a>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '100px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button onClick={() => window.history.back()} className="btn-ghost" style={{ padding: '8px' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{id ? 'Edit Student' : 'Register New Student'}</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0 }}>{id ? 'Update student details.' : 'Complete the multi-step form to enroll a student.'}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '32px' }}>
        {/* Sidebar Stepper */}
        <div className="premium-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {STEPS.map((step, index) => (
              <div 
                key={step.id} 
                onClick={() => setCurrentStep(step.id)}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '8px', cursor: 'pointer',
                  backgroundColor: currentStep === step.id ? 'rgba(217,119,6,0.1)' : 'transparent',
                  color: currentStep === step.id ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: currentStep === step.id ? 600 : 500
                }}
              >
                <div style={{ 
                  width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  backgroundColor: currentStep === step.id ? 'var(--primary-color)' : '#e2e8f0',
                  color: currentStep === step.id ? 'white' : 'inherit'
                }}>
                  {index + 1}
                </div>
                {step.name}
              </div>
            ))}
          </div>
        </div>

        {/* Form Content */}
        <div className="premium-card" style={{ padding: '32px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            {STEPS.find(s => s.id === currentStep)?.icon}
            {STEPS.find(s => s.id === currentStep)?.name} Information
          </h2>
          
          <div style={{ minHeight: '400px' }}>
            {renderStepContent()}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
            <button 
              className="btn-secondary" 
              onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
            >
              Back
            </button>
            
            {currentStep < 7 ? (
              <button className="btn-primary" onClick={() => setCurrentStep(prev => Math.min(7, prev + 1))}>
                Next Step
              </button>
            ) : (
              <button className="btn-primary" onClick={handleSave} disabled={loading}>
                <Save size={18} /> {loading ? 'Saving...' : 'Register Student'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddStudentPage;
