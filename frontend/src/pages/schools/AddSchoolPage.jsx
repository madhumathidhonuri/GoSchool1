import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, ArrowRight, Save, X, Upload, Check, Eye, EyeOff, Key, 
  MapPin, CheckCircle, Info, Shield, Radio, ShieldAlert 
} from 'lucide-react';
import axiosInstance from '../../api/axios';

const STEPS = [
  { number: 1, label: 'Basic Information' },
  { number: 2, label: 'Contact Details' },
  { number: 3, label: 'Address' },
  { number: 4, label: 'School Administrator' },
  { number: 5, label: 'Transport Configuration' },
  { number: 6, label: 'Notification Settings' },
  { number: 7, label: 'Subscription' },
  { number: 8, label: 'Review & Create' }
];

const SCHOOL_TYPES = [
  'Public School', 'Private School', 'International School', 
  'CBSE', 'ICSE', 'State Board', 'IB'
];

const ACADEMIC_YEARS = [
  '2025-2026', '2026-2027', '2027-2028'
];

const STATES = [
  'Delhi', 'West Bengal', 'Maharashtra', 'Karnataka', 'Tamil Nadu', 
  'Uttar Pradesh', 'Gujarat', 'Rajasthan', 'Haryana', 'Uttarakhand'
];

const COUNTRIES = [
  'India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Singapore'
];

const SUBSCRIPTION_PLANS = [
  'Basic', 'Standard', 'Premium', 'Enterprise'
];

const ROLES = [
  'Principal', 'Vice Principal', 'Transport Manager', 'Administrator'
];

const AddSchoolPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const fileInputRef = useRef(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('logo', file);

    try {
      const res = await axiosInstance.post('/api/schools/upload-logo', uploadData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data && res.data.success) {
        setFormData(prev => ({ ...prev, logoUrl: res.data.fileUrl }));
      }
    } catch (err) {
      console.error('Error uploading logo:', err);
      alert('Failed to upload logo: ' + (err.response?.data?.error || err.message));
    }
  };
  
  // Search state for dropdowns
  const [typeSearch, setTypeSearch] = useState('');
  const [yearSearch, setYearSearch] = useState('');
  const [stateSearch, setStateSearch] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [planSearch, setPlanSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');

  // Dropdown open states
  const [dropdownOpen, setDropdownOpen] = useState({
    type: false, year: false, state: false, country: false, plan: false, role: false
  });

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    name: '',
    code: '',
    schoolType: 'Private School',
    affiliation: '',
    academicYear: '2025-2026',
    status: 'Active',
    logoUrl: '',

    // Step 2: Contact Details
    email: '',
    phone: '',
    altPhone: '',
    website: '',
    emergencyPhone: '',

    // Step 3: Address
    addressLine1: '',
    addressLine2: '',
    city: '',
    district: '',
    state: 'Delhi',
    country: 'India',
    pincode: '',
    latitude: '',
    longitude: '',

    // Step 4: School Admin
    adminName: '',
    adminDesignation: 'Principal',
    adminEmail: '',
    adminMobile: '',
    adminUsername: '',
    adminPassword: '',
    adminConfirmPassword: '',

    // Step 5: Transport Configuration
    maxBuses: '20',
    maxStudents: '500',
    maxParents: '500',
    maxDrivers: '20',
    maxAttendants: '20',
    speedLimit: '50',
    pickupAlertTime: '10 Minutes',
    dropAlertTime: '10 Minutes',
    geofenceRadius: '100',
    gpsInterval: '10',

    // Step 6: Notification Settings
    pushNotif: true,
    smsNotif: true,
    voiceNotif: false,
    emailNotif: true,
    delayAlert: true,
    emergencySosAlert: true,
    arrivalAlert: true,
    boardingAlert: true,
    dropAlert: true,

    // Step 7: Subscription
    subPlan: 'Standard',
    subStartDate: new Date().toISOString().split('T')[0],
    subEndDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
    maxActiveUsers: '50',
    storageLimit: '10 GB',
    subStatus: 'Active'
  });

  useEffect(() => {
    if (id) {
      setLoading(true);
      axiosInstance.get(`/api/schools/${id}`)
        .then(res => {
          if (res.data && res.data.success) {
            const s = res.data.data;
            const addressParts = s.address ? s.address.split(', ') : [''];
            setFormData(prev => ({
              ...prev,
              name: s.name || '',
              code: s.code || '',
              email: s.email || '',
              phone: s.phone || '',
              addressLine1: addressParts[0] || '',
              addressLine2: addressParts.slice(1).join(', ') || '',
              city: s.city || '',
              state: s.state || 'Delhi',
              pincode: s.pincode || '',
              logoUrl: s.logo_url || '',
              adminName: s.principal || '',
              status: s.is_active === false ? 'Inactive' : 'Active'
            }));
          }
        })
        .catch(err => console.error("Error fetching school:", err))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData(prev => ({
          ...prev,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6)
        }));
      },
      (error) => {
        console.error("Error detecting location:", error);
        // Fallback to coordinates from screenshot (Hyderabad/Telangana region)
        setFormData(prev => ({
          ...prev,
          latitude: "17.3561",
          longitude: "78.5333"
        }));
      }
    );
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const setDropdownValue = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
    
    // Map form fields to their corresponding dropdownOpen state keys
    const fieldToDropdownKey = {
      schoolType: 'type',
      academicYear: 'year',
      state: 'state',
      country: 'country',
      subPlan: 'plan',
      adminDesignation: 'role'
    };
    
    const key = fieldToDropdownKey[field] || field;
    setDropdownOpen(prev => ({ ...prev, [key]: false }));
  };

  // Generate random password
  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
    let password = "";
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({
      ...prev,
      adminPassword: password,
      adminConfirmPassword: password
    }));
  };

  // Form step validation check
  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.name.trim() !== '' && formData.code.trim() !== '' && formData.academicYear !== '';
      case 2:
        return formData.email.trim() !== '' && formData.phone.trim() !== '';
      case 3:
        return formData.addressLine1.trim() !== '' && formData.city.trim() !== '' && formData.state.trim() !== '' && formData.country.trim() !== '' && formData.pincode.trim() !== '';
      case 4:
        return formData.adminName.trim() !== '' && formData.adminEmail.trim() !== '' && formData.adminMobile.trim() !== '' && formData.adminUsername.trim() !== '' && formData.adminPassword.trim() !== '' && formData.adminPassword === formData.adminConfirmPassword;
      default:
        return true;
    }
  };

  // Handle Form Submit
  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        code: formData.code,
        principal: formData.adminDesignation === 'Principal' ? formData.adminName : '',
        transport_manager: formData.adminDesignation === 'Transport Manager' ? formData.adminName : 'Operator',
        email: formData.email,
        phone: formData.phone,
        address: formData.addressLine1 + (formData.addressLine2 ? ', ' + formData.addressLine2 : ''),
        city: formData.city,
        state: formData.state,
        pincode: formData.pincode,
        logo_url: formData.logoUrl,
        // Administrator Details
        adminName: formData.adminName,
        adminEmail: formData.adminEmail,
        adminMobile: formData.adminMobile,
        adminUsername: formData.adminUsername,
        adminPassword: formData.adminPassword
      };

      if (id) {
        payload.is_active = formData.status === 'Active';
        await axiosInstance.put(`/api/schools/${id}`, payload);
      } else {
        await axiosInstance.post('/api/schools', payload);
      }
      setSuccessDialogOpen(true);
    } catch (err) {
      console.error('Error creating school:', err.response?.data || err.message);
      alert('Error creating school: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-slide-up" style={{ minHeight: '85vh', position: 'relative', fontFamily: 'Poppins, sans-serif' }}>
      
      {/* Breadcrumb Header */}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px', fontWeight: 600 }}>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>Dashboard</span>
          <span>&gt;</span>
          <span style={{ cursor: 'pointer' }} onClick={() => navigate('/schools')}>Schools</span>
          <span>&gt;</span>
          <span style={{ color: 'var(--primary)' }}>{id ? 'Edit School' : 'Add School'}</span>
        </div>
        <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
          {id ? 'Edit School' : 'Add New School'}
        </h1>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
          Create a new school and configure transport settings.
        </p>
      </div>

      {/* Main Container */}
      <div style={{ display: 'flex', gap: '28px', alignItems: 'flex-start' }}>
        
        {/* Left Side: Sticky Stepper Progress */}
        <div className="premium-card bg-white" style={{ flex: '0 0 280px', position: 'sticky', top: '100px', border: '1px solid var(--border)', padding: '24px 20px', borderRadius: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '20px' }}>
            Onboarding Progress
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {STEPS.map((step) => {
              const isActive = currentStep === step.number;
              const isCompleted = currentStep > step.number;
              return (
                <div key={step.number} style={{ display: 'flex', alignItems: 'center', gap: '12px', opacity: isActive || isCompleted ? 1 : 0.5 }}>
                  <div style={{
                    width: '32px', height: '32px', borderRadius: '50%',
                    background: isCompleted ? 'var(--primary)' : isActive ? 'var(--text-primary)' : 'var(--bg-base)',
                    color: isCompleted || isActive ? '#fff' : 'var(--text-secondary)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px',
                    border: isActive ? '2px solid var(--primary)' : '1px solid var(--border-light)'
                  }}>
                    {isCompleted ? <Check size={16} /> : step.number}
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: isActive ? 700 : 500, color: isActive ? 'var(--primary)' : 'var(--text-primary)' }}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Step Content Area */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="premium-card bg-white" style={{ border: '1px solid var(--border)', padding: '36px', borderRadius: '16px', minHeight: '520px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            
            {/* Step Inner View */}
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '24px', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                {STEPS[currentStep - 1].label}
              </h2>

              {/* STEP 1: BASIC INFO */}
              {currentStep === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Upload Logo Component */}
                  <div>
                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>School Logo</label>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleLogoUpload} 
                      accept="image/*" 
                      style={{ display: 'none' }} 
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div 
                        style={{ 
                          width: '80px', height: '80px', borderRadius: '12px', 
                          border: '2px dashed var(--border)', display: 'flex', 
                          alignItems: 'center', justifyContent: 'center', 
                          background: 'var(--bg-base)', color: 'var(--text-secondary)',
                          cursor: 'pointer', overflow: 'hidden'
                        }}
                        onClick={() => fileInputRef.current.click()}
                      >
                        {formData.logoUrl ? (
                          <img src={formData.logoUrl} alt="School Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <Upload size={24} />
                        )}
                      </div>
                      <div>
                        <button 
                          type="button"
                          className="btn-ghost" 
                          style={{ fontSize: '12px', padding: '8px 16px' }}
                          onClick={() => fileInputRef.current.click()}
                        >
                          Upload School Logo
                        </button>
                        <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>PNG, JPG or SVG. Max 2MB.</p>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">School Name *</label>
                      <input type="text" name="name" className="input-field" placeholder="e.g. Oakridge International School" value={formData.name} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">School Code *</label>
                      <input type="text" name="code" className="input-field" placeholder="e.g. OIS-BLR" value={formData.code} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    
                    <div>
                      <label className="form-label">School Type *</label>
                      <input type="text" name="schoolType" className="input-field" placeholder="e.g. CBSE, Private, International" value={formData.schoolType} onChange={handleChange} />
                    </div>

                    <div>
                      <label className="form-label">Affiliation</label>
                      <input type="text" name="affiliation" className="input-field" placeholder="e.g. Central Board of Secondary Education" value={formData.affiliation} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Academic Year *</label>
                      <input type="text" name="academicYear" className="input-field" placeholder="e.g. 2025-2026" value={formData.academicYear} onChange={handleChange} />
                    </div>

                    <div>
                      <label className="form-label">Status *</label>
                      <select name="status" className="input-field" value={formData.status} onChange={handleChange}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CONTACT DETAILS */}
              {currentStep === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Official Email *</label>
                      <input type="email" name="email" className="input-field" placeholder="e.g. contact@oakridge.edu.in" value={formData.email} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Primary Phone *</label>
                      <input type="text" name="phone" className="input-field" placeholder="e.g. +91 80 4920 1200" value={formData.phone} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Alternate Phone</label>
                      <input type="text" name="altPhone" className="input-field" placeholder="e.g. +91 80 4920 1201" value={formData.altPhone} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Website</label>
                      <input type="text" name="website" className="input-field" placeholder="e.g. https://www.oakridge.edu.in" value={formData.website} onChange={handleChange} />
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Emergency Contact Number</label>
                    <input type="text" name="emergencyPhone" className="input-field" placeholder="e.g. +91 99999 88888" value={formData.emergencyPhone} onChange={handleChange} />
                  </div>
                </div>
              )}

              {/* STEP 3: ADDRESS */}
              {currentStep === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Address Line 1 *</label>
                      <input type="text" name="addressLine1" className="input-field" placeholder="Street Address, P.O. Box" value={formData.addressLine1} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Address Line 2</label>
                      <input type="text" name="addressLine2" className="input-field" placeholder="Apartment, Suite, Unit, Building" value={formData.addressLine2} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">City *</label>
                      <input type="text" name="city" className="input-field" placeholder="City" value={formData.city} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">District</label>
                      <input type="text" name="district" className="input-field" placeholder="District" value={formData.district} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">PIN Code *</label>
                      <input type="text" name="pincode" className="input-field" placeholder="PIN Code" value={formData.pincode} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">State *</label>
                      <input type="text" name="state" className="input-field" placeholder="State" value={formData.state} onChange={handleChange} />
                    </div>

                    <div>
                      <label className="form-label">Country *</label>
                      <input type="text" name="country" className="input-field" placeholder="Country" value={formData.country} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'flex-end' }}>
                    <div>
                      <label className="form-label">Latitude</label>
                      <input type="text" name="latitude" className="input-field" placeholder="e.g. 12.9716" value={formData.latitude} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Longitude</label>
                      <input type="text" name="longitude" className="input-field" placeholder="e.g. 77.5946" value={formData.longitude} onChange={handleChange} />
                    </div>
                  </div>

                  {/* Active Google Map Location Picker / Auto-Detect */}
                  <div className="premium-card" style={{ border: '1px solid var(--border)', background: 'var(--bg-base)', padding: '24px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', minHeight: '120px' }}>
                    <MapPin size={24} style={{ color: 'var(--primary)', marginBottom: '8px' }} />
                    <button 
                      type="button" 
                      className="btn-ghost" 
                      style={{ padding: '8px 16px', fontSize: '13px' }}
                      onClick={handleDetectLocation}
                    >
                      Detect Current Location Coordinates
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: SCHOOL ADMINISTRATOR */}
              {currentStep === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Administrator Name *</label>
                      <input type="text" name="adminName" className="input-field" placeholder="Full Name" value={formData.adminName} onChange={handleChange} />
                    </div>
                    
                    <div>
                      <label className="form-label">Designation *</label>
                      <input type="text" name="adminDesignation" className="input-field" placeholder="e.g. Principal, Transport Manager" value={formData.adminDesignation} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Email *</label>
                      <input type="email" name="adminEmail" className="input-field" placeholder="e.g. admin.ois@oakridge.edu" value={formData.adminEmail} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Mobile *</label>
                      <input type="text" name="adminMobile" className="input-field" placeholder="Mobile Number" value={formData.adminMobile} onChange={handleChange} />
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Username *</label>
                    <input type="text" name="adminUsername" className="input-field" placeholder="Username for login" value={formData.adminUsername} onChange={handleChange} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'flex-end' }}>
                    <div style={{ position: 'relative' }}>
                      <label className="form-label">Password *</label>
                      <input 
                        type={showPassword ? 'text' : 'password'} 
                        name="adminPassword" 
                        className="input-field" 
                        placeholder="••••••••••••" 
                        value={formData.adminPassword} 
                        onChange={handleChange} 
                      />
                      <button 
                        type="button" 
                        style={{ position: 'absolute', right: '12px', top: '38px', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <div style={{ flex: 1 }}>
                        <label className="form-label">Confirm Password *</label>
                        <input type="password" name="adminConfirmPassword" className="input-field" placeholder="••••••••••••" value={formData.adminConfirmPassword} onChange={handleChange} />
                      </div>
                      <button type="button" className="btn-ghost" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '10px 14px', height: '42px', minWidth: '130px', fontSize: '12px' }} onClick={generatePassword}>
                        <Key size={14} /> Generate
                      </button>
                    </div>
                  </div>
                  {formData.adminPassword && formData.adminConfirmPassword && formData.adminPassword !== formData.adminConfirmPassword && (
                    <span style={{ fontSize: '12px', color: 'var(--danger)', fontWeight: 600 }}>Passwords do not match.</span>
                  )}
                </div>
              )}

              {/* STEP 5: TRANSPORT CONFIGURATION */}
              {currentStep === 5 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Max Buses</label>
                      <input type="number" name="maxBuses" className="input-field" value={formData.maxBuses} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Max Students</label>
                      <input type="number" name="maxStudents" className="input-field" value={formData.maxStudents} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Max Parents</label>
                      <input type="number" name="maxParents" className="input-field" value={formData.maxParents} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Max Drivers</label>
                      <input type="number" name="maxDrivers" className="input-field" value={formData.maxDrivers} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Max Attendants</label>
                      <input type="number" name="maxAttendants" className="input-field" value={formData.maxAttendants} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Speed Limit (km/h)</label>
                      <input type="number" name="speedLimit" className="input-field" value={formData.speedLimit} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Pickup Alert Window</label>
                      <select name="pickupAlertTime" className="input-field" value={formData.pickupAlertTime} onChange={handleChange}>
                        <option value="5 Minutes">5 Minutes before stop</option>
                        <option value="10 Minutes">10 Minutes before stop</option>
                        <option value="15 Minutes">15 Minutes before stop</option>
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Drop Alert Window</label>
                      <select name="dropAlertTime" className="input-field" value={formData.dropAlertTime} onChange={handleChange}>
                        <option value="5 Minutes">5 Minutes before stop</option>
                        <option value="10 Minutes">10 Minutes before stop</option>
                        <option value="15 Minutes">15 Minutes before stop</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Geofence Radius (meters)</label>
                      <input type="number" name="geofenceRadius" className="input-field" value={formData.geofenceRadius} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">GPS Ping Interval (seconds)</label>
                      <input type="number" name="gpsInterval" className="input-field" value={formData.gpsInterval} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: NOTIFICATION SETTINGS */}
              {currentStep === 6 && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  
                  {/* Channels Card */}
                  <div className="premium-card" style={{ padding: '24px', border: '1px solid var(--border)', background: 'var(--bg-base)' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <Shield size={18} style={{ color: 'var(--primary)' }} /> Notification Channels
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="pushNotif" checked={formData.pushNotif} onChange={handleChange} /> Enable Push Notifications
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="smsNotif" checked={formData.smsNotif} onChange={handleChange} /> Enable SMS Notifications
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="voiceNotif" checked={formData.voiceNotif} onChange={handleChange} /> Enable Voice Calls (Robo-Call)
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="emailNotif" checked={formData.emailNotif} onChange={handleChange} /> Enable Email Alerts
                      </label>
                    </div>
                  </div>

                  {/* Trigger Events Card */}
                  <div className="premium-card" style={{ padding: '24px', border: '1px solid var(--border)', background: 'var(--bg-base)' }}>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <ShieldAlert size={18} style={{ color: 'var(--primary)' }} /> Trigger Events
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="delayAlert" checked={formData.delayAlert} onChange={handleChange} /> Delay / Speeding Alerts
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="emergencySosAlert" checked={formData.emergencySosAlert} onChange={handleChange} /> Emergency SOS Alerts
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="arrivalAlert" checked={formData.arrivalAlert} onChange={handleChange} /> Bus Arrival at Stop Alerts
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="boardingAlert" checked={formData.boardingAlert} onChange={handleChange} /> Student Boarding Alerts
                      </label>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', cursor: 'pointer' }}>
                        <input type="checkbox" name="dropAlert" checked={formData.dropAlert} onChange={handleChange} /> Student Drop-off Alerts
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 7: SUBSCRIPTION */}
              {currentStep === 7 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Subscription Plan *</label>
                      <select name="subPlan" className="input-field" value={formData.subPlan} onChange={handleChange}>
                        <option value="Basic">Basic</option>
                        <option value="Standard">Standard</option>
                        <option value="Premium">Premium</option>
                        <option value="Enterprise">Enterprise</option>
                      </select>
                    </div>

                    <div>
                      <label className="form-label">Status</label>
                      <select name="subStatus" className="input-field" value={formData.subStatus} onChange={handleChange}>
                        <option value="Active">Active</option>
                        <option value="Expired">Expired</option>
                        <option value="Suspended">Suspended</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Subscription Start Date</label>
                      <input type="date" name="subStartDate" className="input-field" value={formData.subStartDate} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Subscription End Date</label>
                      <input type="date" name="subEndDate" className="input-field" value={formData.subEndDate} onChange={handleChange} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div>
                      <label className="form-label">Max Active Web Users</label>
                      <input type="number" name="maxActiveUsers" className="input-field" value={formData.maxActiveUsers} onChange={handleChange} />
                    </div>
                    <div>
                      <label className="form-label">Data Storage Limit</label>
                      <input type="text" name="storageLimit" className="input-field" value={formData.storageLimit} onChange={handleChange} />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 8: REVIEW & CREATE */}
              {currentStep === 8 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  
                  {/* Summary Grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    
                    <div className="premium-card" style={{ padding: '20px', border: '1px solid var(--border)' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)', marginBottom: '12px' }}>School Information</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                        <div><strong>Name:</strong> {formData.name}</div>
                        <div><strong>Code:</strong> {formData.code}</div>
                        <div><strong>Type:</strong> {formData.schoolType}</div>
                        <div><strong>Email:</strong> {formData.email}</div>
                        <div><strong>Phone:</strong> {formData.phone}</div>
                        <div><strong>Address:</strong> {formData.addressLine1}, {formData.city}, {formData.state}</div>
                      </div>
                    </div>

                    <div className="premium-card" style={{ padding: '20px', border: '1px solid var(--border)' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)', marginBottom: '12px' }}>Administrator Details</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                        <div><strong>Name:</strong> {formData.adminName}</div>
                        <div><strong>Role:</strong> {formData.adminDesignation}</div>
                        <div><strong>Email:</strong> {formData.adminEmail}</div>
                        <div><strong>Mobile:</strong> {formData.adminMobile}</div>
                        <div><strong>Username:</strong> {formData.adminUsername}</div>
                      </div>
                    </div>

                    <div className="premium-card" style={{ padding: '20px', border: '1px solid var(--border)' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)', marginBottom: '12px' }}>Transport limits</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                        <div><strong>Buses Capacity Limit:</strong> {formData.maxBuses}</div>
                        <div><strong>Students / Parents Limit:</strong> {formData.maxStudents} / {formData.maxParents}</div>
                        <div><strong>Speed Limit Threshold:</strong> {formData.speedLimit} km/h</div>
                        <div><strong>Geofence Radius:</strong> {formData.geofenceRadius} meters</div>
                      </div>
                    </div>

                    <div className="premium-card" style={{ padding: '20px', border: '1px solid var(--border)' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)', marginBottom: '12px' }}>Subscription Plan</h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                        <div><strong>Plan Tier:</strong> {formData.subPlan}</div>
                        <div><strong>Duration:</strong> {formData.subStartDate} to {formData.subEndDate}</div>
                        <div><strong>Max Users:</strong> {formData.maxActiveUsers}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Stepper Buttons Panel */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '40px', borderTop: '1px solid var(--border-light)', paddingTop: '24px' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn-ghost" style={{ padding: '10px 20px' }} onClick={() => navigate('/schools')}>Cancel</button>
                <button className="btn-ghost" style={{ padding: '10px 20px' }}>Save Draft</button>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                {currentStep > 1 && (
                  <button className="btn-ghost" style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '10px 20px' }} onClick={() => setCurrentStep(prev => prev - 1)}>
                    <ArrowLeft size={16} /> Previous
                  </button>
                )}

                {currentStep < 8 ? (
                  <button 
                    className="btn-primary" 
                    style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '10px 20px' }}
                    disabled={!isStepValid()}
                    onClick={() => setCurrentStep(prev => prev + 1)}
                  >
                    Next <ArrowRight size={16} />
                  </button>
                ) : (
                  <button className="btn-primary" onClick={handleFinalSubmit} disabled={loading}>
                  {loading ? 'Processing...' : (id ? 'Save Changes' : 'Creating...')} <Check size={16} />
                </button>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Success Dialog Modal */}
      {successDialogOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="premium-card bg-white" style={{ maxWidth: '440px', padding: '36px', textAlign: 'center', borderRadius: '16px', border: '2px solid var(--primary)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%',
              background: 'rgba(212, 160, 23, 0.1)', border: '2px solid var(--primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)',
              margin: '0 auto 20px auto'
            }}>
              <Check size={32} />
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
              {id ? 'School Updated Successfully' : 'School Created Successfully'}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '28px' }}>
              {id 
                ? 'The school record and its parameters have been successfully updated.' 
                : 'The school record, its administrator profile, default roles, transport parameters, and dashboards have been initialized.'
              }
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button className="btn-primary w-full" style={{ padding: '12px' }} onClick={() => navigate('/schools')}>
                Manage School
              </button>
              <button className="btn-ghost w-full" style={{ padding: '12px' }} onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AddSchoolPage;
