import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axios';
import { 
  ArrowLeft, AlertTriangle, Phone, Activity, Bus, Key, GraduationCap, Building, 
  Clock, Link2, IdCard, Users, Printer, Download, MapPin, CheckCircle2, Navigation, 
  FileText, Eye, Edit, BusFront, Calendar, Shield, Dna, FileDigit
} from 'lucide-react';

const EnterpriseCard = ({ title, subtitle, icon: Icon, iconColor, iconBg, children }) => (
  <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
      <div style={{ width: '56px', height: '56px', borderRadius: '14px', backgroundColor: iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: iconColor }}>
        <Icon size={28} />
      </div>
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 4px 0', color: '#1e293b' }}>{title}</h2>
        <div style={{ fontSize: '14px', color: '#64748b' }}>{subtitle}</div>
      </div>
    </div>
    <div style={{ width: '100%', height: '1px', backgroundColor: '#f1f5f9', marginBottom: '8px' }} />
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {children}
    </div>
  </div>
);

const InfoRow = ({ label, value, highlight, isLast }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '56px', borderBottom: isLast ? 'none' : '1px solid #f1f5f9' }}>
    <div style={{ fontSize: '14px', color: '#64748b' }}>{label}</div>
    <div style={{ fontSize: '16px', fontWeight: 600, color: highlight ? '#ef4444' : '#1e293b', textAlign: 'right' }}>{value}</div>
  </div>
);

const QuickInfoRow = ({ icon: Icon, color, bg, label, value }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', minHeight: '56px', borderBottom: '1px solid #f1f5f9' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: color }}>
        <Icon size={18} />
      </div>
      <span style={{ fontSize: '14px', color: '#64748b' }}>{label}</span>
    </div>
    <span style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b' }}>{value}</span>
  </div>
);

const TimelineItem = ({ title, time, isLast }) => (
  <div style={{ display: 'flex', gap: '16px', position: 'relative', paddingBottom: isLast ? '0' : '24px' }}>
    {!isLast && <div style={{ position: 'absolute', left: '11px', top: '24px', bottom: '0', width: '2px', backgroundColor: '#e2e8f0' }} />}
    <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1, marginTop: '2px' }}>
      <CheckCircle2 size={14} color="white" />
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b' }}>{title}</span>
      <span style={{ fontSize: '13px', color: '#64748b' }}>{time}</span>
    </div>
  </div>
);

const DocumentCard = ({ title }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
      <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569' }}>
        <FileText size={20} />
      </div>
      <span style={{ fontSize: '15px', fontWeight: 600, color: '#1e293b' }}>{title}</span>
    </div>
    <div style={{ display: 'flex', gap: '8px' }}>
      <button className="btn-ghost" style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '13px' }}><Eye size={14} /> View</button>
      <button className="btn-ghost" style={{ padding: '6px 12px', borderRadius: '6px', fontSize: '13px' }}><Download size={14} /> Download</button>
    </div>
  </div>
);

const StudentDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const fetchStudent = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/api/students-parents/students/${id}`);
      if (res.data.success) {
        setStudent(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch student details", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading student profile...</div>;
  }

  if (!student) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '24px', color: '#1e293b', marginBottom: '16px' }}>Student Not Found</h2>
        <button onClick={() => navigate('/students')} className="btn-primary">Return to Roster</button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px', backgroundColor: '#F8F9FC', minHeight: '100vh', margin: '-24px', padding: '24px' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '13px', color: '#64748b', fontWeight: 500, letterSpacing: '0.02em' }}>
              Dashboard / Students / <span style={{ color: '#0f172a', fontWeight: 600 }}>Student Profile</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button onClick={() => navigate('/students')} style={{ padding: '8px', border: '1px solid #e2e8f0', background: 'white', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ArrowLeft size={20} color="#475569" />
              </button>
              <h1 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: '#0f172a' }}>Student Profile</h1>
            </div>
          </div>
          
          {/* Action buttons removed */}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '30% 1fr', gap: '32px', alignItems: 'start' }}>
          
          {/* Left Column - 30% */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', position: 'sticky', top: '24px' }}>
            
            {/* Profile Card */}
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '40px 24px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
              <div style={{ width: '120px', height: '120px', borderRadius: '50%', backgroundColor: '#f1f5f9', border: '4px solid white', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {student.photo_url ? (
                  <img src={student.photo_url} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: '48px', fontWeight: 700, color: 'var(--primary-color)' }}>{student.name[0]}</span>
                )}
              </div>
              
              <h1 style={{ fontSize: '22px', fontWeight: 800, margin: '0 0 8px 0', color: '#1e293b' }}>
                {student.name} {student.last_name || ''}
              </h1>
              <div style={{ fontSize: '15px', color: '#64748b', fontWeight: 500, marginBottom: '16px' }}>
                Class {student.class || 'N/A'} {student.section ? `– ${student.section}` : ''}
              </div>
              
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 16px', backgroundColor: student.status === 'Inactive' ? '#fef2f2' : '#ecfdf5', color: student.status === 'Inactive' ? '#ef4444' : '#10b981', borderRadius: '100px', fontSize: '14px', fontWeight: 600, marginBottom: '32px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: student.status === 'Inactive' ? '#ef4444' : '#10b981' }} />
                {student.status || 'Active'}
              </div>

              <div style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '32px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admission No</span>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>{student.admission_number || 'N/A'}</span>
                </div>
                <div style={{ width: '1px', backgroundColor: '#e2e8f0' }} />
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Student ID</span>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>{student.id || 'N/A'}</span>
                </div>
              </div>

              <div style={{ width: '100%', height: '1px', backgroundColor: '#f1f5f9', marginBottom: '8px' }} />

              <div style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
                <QuickInfoRow icon={GraduationCap} color="#3b82f6" bg="#eff6ff" label="Class" value={`${student.class || 'N/A'} ${student.section || ''}`} />
                <QuickInfoRow icon={Building} color="#a855f7" bg="#f3e8ff" label="School" value={student.school_name || 'N/A'} />
                <QuickInfoRow icon={Clock} color="#f97316" bg="#ffedd5" label="Shift" value={student.shift || 'N/A'} />
                <QuickInfoRow icon={Navigation} color="#06b6d4" bg="#cffafe" label="Route" value={student.route_name || 'N/A'} />
                <QuickInfoRow icon={Bus} color="#10b981" bg="#ecfdf5" label="Bus Number" value={student.vehicle_number || 'N/A'} />
                <QuickInfoRow icon={IdCard} color="#6366f1" bg="#e0e7ff" label="RFID Status" value={student.rfid_card ? 'Assigned' : 'Pending'} />
                <QuickInfoRow icon={Phone} color="#ec4899" bg="#fce7f3" label="Parent Mobile" value={student.parent_phone || 'N/A'} />
                <QuickInfoRow icon={Activity} color="#8b5cf6" bg="#ede9fe" label="Attendance" value="94.5%" />
              </div>
            </div>
          </div>

          {/* Right Column - 70% */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Card 1: Identity & Academic */}
            <EnterpriseCard 
              title="Identity & Academic" 
              subtitle="Basic student information" 
              icon={IdCard} iconColor="#3b82f6" iconBg="#eff6ff"
            >
              <InfoRow label="Date of Birth" value={student.date_of_birth ? new Date(student.date_of_birth).toLocaleDateString() : 'N/A'} />
              <InfoRow label="Gender" value={student.gender || 'N/A'} />
              <InfoRow label="Blood Group" value={student.blood_group || 'N/A'} />
              <InfoRow label="Admission Number" value={student.admission_number || 'N/A'} />
              <InfoRow label="Roll Number" value="1042" />
              <InfoRow label="RFID Card" value={student.rfid_card || 'Not Assigned'} />
              <InfoRow label="Academic Year" value="2026-2027" />
              <InfoRow label="Section" value={student.section || 'N/A'} isLast />
            </EnterpriseCard>

            {/* Card 2: Parent & Contact Information */}
            <EnterpriseCard 
              title="Parent & Contact Information" 
              subtitle="Guardian information" 
              icon={Users} iconColor="#a855f7" iconBg="#f3e8ff"
            >
              <InfoRow label="Father Name" value={student.parent_name || 'N/A'} />
              <InfoRow label="Mother Name" value="Mock Mother Name" />
              <InfoRow label="Guardian" value="Mock Guardian" />
              <InfoRow label="Primary Mobile" value={student.parent_phone || 'N/A'} />
              <InfoRow label="Secondary Mobile" value="N/A" />
              <InfoRow label="Email" value={student.email || 'N/A'} />
              <InfoRow label="Residential Address" value={`${student.address_line || 'N/A'} ${student.city ? `, ${student.city}` : ''}`} />
              <InfoRow label="Emergency Contact" value={student.emergency_contact_name || 'N/A'} />
              <InfoRow label="Relationship" value="Father" isLast />
            </EnterpriseCard>

            {/* Card 3: Transport Details */}
            <EnterpriseCard 
              title="Transport Details" 
              subtitle="Assigned transportation" 
              icon={Bus} iconColor="#10b981" iconBg="#ecfdf5"
            >
              <InfoRow label="Assigned Route" value={student.route_name || 'Unassigned'} />
              <InfoRow label="Assigned Bus" value={student.vehicle_number || 'Unassigned'} />
              <InfoRow label="Vehicle Number" value={student.vehicle_number || 'Unassigned'} />
              <InfoRow label="Driver Name" value={student.driver_name || 'N/A'} />
              <InfoRow label="Driver Mobile" value={student.driver_mobile || 'N/A'} />
              <InfoRow label="Attendant" value="Mock Attendant" />
              <InfoRow label="Attendant Mobile" value="9876543210" />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '24px' }}>
                {/* Pickup Mini Card */}
                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>Pickup Stop</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '13px' }}>Stop Name</span><span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'right' }}>{student.pickup_stop_name || 'N/A'}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '13px' }}>Pickup Time</span><span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'right' }}>{student.pickup_time ? student.pickup_time.substring(0,5) : 'N/A'}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '13px' }}>Stop Code</span><span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'right' }}>PU-001</span></div>
                  </div>
                </div>
                {/* Drop Mini Card */}
                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                    <span style={{ fontWeight: 700, color: '#0f172a' }}>Drop Stop</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '13px' }}>Stop Name</span><span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'right' }}>{student.drop_stop_name || 'N/A'}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '13px' }}>Drop Time</span><span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'right' }}>{student.drop_time ? student.drop_time.substring(0,5) : 'N/A'}</span></div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '13px' }}>Stop Code</span><span style={{ fontWeight: 600, fontSize: '14px', textAlign: 'right' }}>DR-001</span></div>
                  </div>
                </div>
              </div>
            </EnterpriseCard>

            {/* Card 4: Emergency Information */}
            <EnterpriseCard 
              title="Emergency Information" 
              subtitle="Medical and emergency details" 
              icon={AlertTriangle} iconColor="#ef4444" iconBg="#fef2f2"
            >
              <InfoRow label="Emergency Contact" value={student.emergency_contact_name || 'N/A'} />
              <InfoRow label="Emergency Phone" value={student.emergency_mobile || 'N/A'} highlight />
              <InfoRow label="Relationship" value="Uncle" />
              <InfoRow label="Medical Conditions" value={student.medical_conditions || 'None reported'} />
              <InfoRow label="Blood Group" value={student.blood_group || 'N/A'} />
              <InfoRow label="Allergies" value={student.allergies || 'None reported'} />
              <InfoRow label="Special Instructions" value="N/A" isLast />
            </EnterpriseCard>

            {/* Card 5: Attendance & Activity */}
            <EnterpriseCard 
              title="Attendance & Activity" 
              subtitle="Recent student activity" 
              icon={Activity} iconColor="#f59e0b" iconBg="#fffbeb"
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', marginBottom: '32px', paddingBottom: '32px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '14px' }}>Attendance %</span><span style={{ fontWeight: 600 }}>94.5%</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '14px' }}>Today's Bus Status</span><span style={{ fontWeight: 600, color: '#10b981' }}>Dropped</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '14px' }}>Last Ride</span><span style={{ fontWeight: 600 }}>Today</span></div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '14px' }}>Boarding Time</span><span style={{ fontWeight: 600 }}>08:05 AM</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '14px' }}>Drop Time</span><span style={{ fontWeight: 600 }}>04:36 PM</span></div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ color: '#64748b', fontSize: '14px' }}>Last GPS Update</span><span style={{ fontWeight: 600 }}>2 mins ago</span></div>
                </div>
              </div>

              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '24px' }}>Today's Timeline</h3>
              <div style={{ paddingLeft: '12px' }}>
                <TimelineItem title="Dropped at Stop" time="04:36 PM" />
                <TimelineItem title="Started Return Trip" time="04:08 PM" />
                <TimelineItem title="Reached School" time="08:42 AM" />
                <TimelineItem title="Boarded Bus" time="08:05 AM" isLast />
              </div>
            </EnterpriseCard>

            {/* Card 6: Documents */}
            <EnterpriseCard 
              title="Documents" 
              subtitle="Uploaded student documents" 
              icon={FileDigit} iconColor="#6366f1" iconBg="#e0e7ff"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <DocumentCard title="Birth Certificate.pdf" />
                <DocumentCard title="Transfer Certificate.pdf" />
                <DocumentCard title="Aadhar Card.pdf" />
                <DocumentCard title="Student Photo.jpg" />
                <DocumentCard title="Medical Certificate.pdf" />
              </div>
            </EnterpriseCard>

          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsPage;
