import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Filter, Download, Eye, Trash2, Upload, Zap, FileSpreadsheet, X, CheckCircle, AlertCircle, Edit2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axios';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showCsvUpload, setShowCsvUpload] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    setLoading(true);
    axiosInstance.get('/api/students-parents/students')
      .then(res => {
        if (res.data && res.data.success) {
          setStudents(res.data.data);
        }
      })
      .catch(err => console.error("Error fetching students:", err))
      .finally(() => setLoading(false));
  };

  const deleteStudent = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await axiosInstance.delete(`/api/students-parents/students/${id}`);
        fetchStudents();
      } catch (err) {
        console.error('Delete failed', err);
      }
    }
  };

  const filteredStudents = students.filter(s => {
    const nameMatch = s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const admMatch = s.admission_number?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return nameMatch || admMatch;
  });

  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'Active').length;
  const transportStudents = students.filter(s => s.transport_required).length;
  const rfidAssigned = students.filter(s => s.rfid_card).length;

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Students Roster
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage student records, parent links, RFID cards, and pickup/drop allocations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn-ghost"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', fontWeight: 600, fontSize: '13px', border: '1px solid #e2e8f0', borderRadius: '10px' }}
            onClick={() => setShowCsvUpload(true)}
          >
            <FileSpreadsheet size={16} /> Bulk Upload
          </button>
          <button
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 16px', fontWeight: 600, fontSize: '13px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(16,185,129,0.25)'
            }}
            onClick={() => setShowQuickAdd(true)}
          >
            <Zap size={16} /> Quick Add
          </button>
          <Link to="/students/add" className="btn-primary" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Plus size={18} /> Full Enrollment
          </Link>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Total Students</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--primary-color)' }}>{totalStudents}</div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Transport Students</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#3b82f6' }}>{transportStudents}</div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Active Students</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#10b981' }}>{activeStudents}</div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>RFID Assigned</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#8b5cf6' }}>{rfidAssigned}</div>
        </div>
      </div>

      <div className="premium-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by student name or admission number..."
              className="input-field"
              style={{ paddingLeft: '38px', borderRadius: '8px' }}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost"><Filter size={16} /> Filters</button>
          <button className="btn-ghost"><Download size={16} /> Export CSV</button>
        </div>
      </div>

      <div className="premium-card" style={{ overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student Details</th>
                <th>Admission No.</th>
                <th>Class & Sec</th>
                <th>Parent Info</th>
                <th>Bus & Route</th>
                <th>Stops (Pickup/Drop)</th>
                <th>RFID Card</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading student roster...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No students registered in the system.
                  </td>
                </tr>
              ) : filteredStudents.map(student => (
                <tr key={student.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {student.photo_url ? (
                        <img src={student.photo_url} alt="" style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontWeight: 600 }}>
                          {student.name[0]}
                        </div>
                      )}
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{student.name}</span>
                    </div>
                  </td>
                  <td>{student.admission_number || 'N/A'}</td>
                  <td>{student.class || 'N/A'} - {student.section || 'N/A'}</td>
                  <td>
                    <div>{student.parent_name || 'Unlinked'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{student.parent_phone || 'N/A'}</div>
                  </td>
                  <td>
                    {student.transport_required ? (
                      <>
                        <div style={{ fontWeight: 500 }}>{student.vehicle_number || 'Unassigned'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{student.route_name || 'Unassigned'}</div>
                      </>
                    ) : (
                      <span style={{ color: 'var(--text-secondary)' }}>No Transport</span>
                    )}
                  </td>
                  <td>
                    {student.transport_required ? (
                      <>
                        <div><span style={{color: '#10b981', fontWeight: 600}}>P:</span> {student.pickup_stop_name || 'N/A'}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}><span style={{color: '#3b82f6', fontWeight: 600}}>D:</span> {student.drop_stop_name || 'N/A'}</div>
                      </>
                    ) : (
                      <span>-</span>
                    )}
                  </td>
                  <td>{student.rfid_card || 'N/A'}</td>
                  <td>
                    <span style={{ 
                      padding: '4px 8px', borderRadius: '100px', fontSize: '12px', fontWeight: 600,
                      backgroundColor: student.status === 'Inactive' ? '#fee2e2' : '#dcfce3',
                      color: student.status === 'Inactive' ? '#ef4444' : '#10b981'
                    }}>
                      {student.status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <Link to={`/students/view/${student.id}`} className="btn-ghost" style={{ padding: '6px', display: 'flex', alignItems: 'center' }} title="View Profile">
                        <Eye size={16} />
                      </Link>
                      <Link to={`/students/edit/${student.id}`} className="btn-ghost" style={{ padding: '6px', display: 'flex', alignItems: 'center' }} title="Edit Profile">
                        <Edit2 size={16} />
                      </Link>
                      <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => deleteStudent(student.id)} title="Delete">
                        <Trash2 size={16} color="#ef4444" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Quick Add Student Modal ── */}
      {showQuickAdd && (
        <QuickAddStudentModal
          onClose={() => setShowQuickAdd(false)}
          onSuccess={() => { setShowQuickAdd(false); fetchStudents(); }}
        />
      )}

      {/* ── CSV Bulk Upload Modal ── */}
      {showCsvUpload && (
        <CsvUploadModal
          onClose={() => setShowCsvUpload(false)}
          onSuccess={() => { setShowCsvUpload(false); fetchStudents(); }}
        />
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════
   QUICK ADD STUDENT — Simple 5-field modal
   ═══════════════════════════════════════════════════ */
const QuickAddStudentModal = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState({ name: '', class: '', section: '', parent_name: '', parent_phone: '', admission_number: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = async () => {
    if (!form.name || !form.parent_name || !form.parent_phone) {
      setError('Student name, parent name, and parent phone are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await axiosInstance.post('/api/students-parents/students', {
        ...form,
        status: 'Active'
      });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add student');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #E2E8F0',
    fontSize: '14px', background: '#F8FAFC', outline: 'none', color: '#111827', transition: 'border 0.2s',
    fontFamily: 'inherit'
  };
  const labelStyle = { fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px', display: 'block' };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '520px',
        boxShadow: '0 25px 60px rgba(0,0,0,0.15)', animation: 'slideUp 0.3s ease-out'
      }}>
        {/* Header */}
        <div style={{ padding: '24px 28px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={20} color="#fff" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>Quick Add Student</h2>
              <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8' }}>Just the essentials — fill in more details later.</p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '8px', color: '#94A3B8' }}>
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <div style={{ padding: '20px 28px' }}>
          {error && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '10px', padding: '10px 14px', marginBottom: '16px', fontSize: '13px', color: '#DC2626', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertCircle size={16} /> {error}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Student Name <span style={{ color: '#EF4444' }}>*</span></label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" style={inputStyle} onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
            </div>
            <div>
              <label style={labelStyle}>Admission No.</label>
              <input name="admission_number" value={form.admission_number} onChange={handleChange} placeholder="e.g. ADM001" style={inputStyle} onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Class</label>
                <input name="class" value={form.class} onChange={handleChange} placeholder="e.g. 5" style={inputStyle} onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Section</label>
                <input name="section" value={form.section} onChange={handleChange} placeholder="e.g. A" style={inputStyle} onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>Parent Name <span style={{ color: '#EF4444' }}>*</span></label>
              <input name="parent_name" value={form.parent_name} onChange={handleChange} placeholder="Father/Mother name" style={inputStyle} onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
            </div>
            <div>
              <label style={labelStyle}>Parent Phone <span style={{ color: '#EF4444' }}>*</span></label>
              <input name="parent_phone" value={form.parent_phone} onChange={handleChange} placeholder="10-digit mobile" style={inputStyle} onFocus={e => e.target.style.borderColor = '#10b981'} onBlur={e => e.target.style.borderColor = '#E2E8F0'} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 28px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F1F5F9' }}>
          <span style={{ fontSize: '12px', color: '#94A3B8' }}>Need more fields? Use <Link to="/students/add" style={{ color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>Full Enrollment</Link></span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={onClose} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#475569' }}>
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: '10px 24px', borderRadius: '10px', border: 'none',
                background: saving ? '#94A3B8' : 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff', fontSize: '13px', fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
                boxShadow: '0 2px 8px rgba(16,185,129,0.3)'
              }}
            >
              {saving ? 'Saving...' : 'Add Student'}
            </button>
          </div>
        </div>
      </div>
      <style>{`@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
};

/* ═══════════════════════════════════════════════════
   CSV BULK UPLOAD — Parse & upload multiple students
   ═══════════════════════════════════════════════════ */
const CsvUploadModal = ({ onClose, onSuccess }) => {
  const fileRef = useRef(null);
  const [step, setStep] = useState('upload'); // upload | preview | result
  const [csvRows, setCsvRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState({ success: 0, failed: 0, errors: [] });

  const parseCsv = (text) => {
    const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    const hdrs = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/\s+/g, '_'));
    setHeaders(hdrs);
    const rows = lines.slice(1).map(line => {
      const vals = line.split(',').map(v => v.trim());
      const row = {};
      hdrs.forEach((h, i) => { row[h] = vals[i] || ''; });
      return row;
    });
    setCsvRows(rows);
    setStep('preview');
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => parseCsv(evt.target.result);
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    setUploading(true);
    let success = 0, failed = 0;
    const errors = [];

    // Map CSV column names to API field names
    const fieldMap = {
      'name': 'name', 'student_name': 'name', 'student': 'name',
      'class': 'class', 'grade': 'class',
      'section': 'section', 'sec': 'section', 'div': 'section',
      'admission_number': 'admission_number', 'admission_no': 'admission_number', 'adm_no': 'admission_number', 'roll_no': 'admission_number',
      'parent_name': 'parent_name', 'father_name': 'parent_name', 'guardian': 'parent_name',
      'parent_phone': 'parent_phone', 'phone': 'parent_phone', 'mobile': 'parent_phone', 'contact': 'parent_phone',
      'gender': 'gender',
      'email': 'email',
    };

    for (let i = 0; i < csvRows.length; i++) {
      const row = csvRows[i];
      const payload = { status: 'Active' };
      Object.entries(row).forEach(([key, val]) => {
        const mapped = fieldMap[key];
        if (mapped && val) payload[mapped] = val;
      });

      if (!payload.name) {
        errors.push(`Row ${i + 1}: Missing student name`);
        failed++;
        continue;
      }

      try {
        await axiosInstance.post('/api/students-parents/students', payload);
        success++;
      } catch (err) {
        errors.push(`Row ${i + 1} (${payload.name}): ${err.response?.data?.error || 'Failed'}`);
        failed++;
      }
    }

    setResult({ success, failed, errors });
    setStep('result');
    setUploading(false);
    if (success > 0) {
      setTimeout(() => onSuccess(), 2000);
    }
  };

  const sampleCsv = `name,class,section,admission_number,parent_name,parent_phone,gender
Ravi Kumar,5,A,ADM001,Suresh Kumar,9876543210,Male
Priya Singh,3,B,ADM002,Rajesh Singh,9876543211,Female
Ananya Sharma,7,A,ADM003,Vikram Sharma,9876543212,Female`;

  const downloadSample = () => {
    const blob = new Blob([sampleCsv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students_sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: '#FFFFFF', borderRadius: '20px', width: '100%', maxWidth: '720px', maxHeight: '85vh',
        boxShadow: '0 25px 60px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', animation: 'slideUp 0.3s ease-out', overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{ padding: '24px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #F1F5F9' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'linear-gradient(135deg, #6366f1, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileSpreadsheet size={20} color="#fff" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>Bulk CSV Upload</h2>
              <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8' }}>
                {step === 'upload' ? 'Upload a CSV file to enrol multiple students at once.' : step === 'preview' ? `${csvRows.length} students ready to import.` : 'Upload complete.'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '8px', color: '#94A3B8' }}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px', flex: 1, overflowY: 'auto' }}>
          {step === 'upload' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Drop zone */}
              <div
                onClick={() => fileRef.current.click()}
                style={{
                  border: '2px dashed #CBD5E1', borderRadius: '16px', padding: '40px', textAlign: 'center', cursor: 'pointer',
                  background: '#F8FAFC', transition: 'all 0.2s'
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6366f1'; e.currentTarget.style.background = '#EEF2FF'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#CBD5E1'; e.currentTarget.style.background = '#F8FAFC'; }}
              >
                <Upload size={32} color="#94A3B8" style={{ marginBottom: '12px' }} />
                <div style={{ fontSize: '15px', fontWeight: 600, color: '#111827' }}>Click to select a CSV file</div>
                <div style={{ fontSize: '12px', color: '#94A3B8', marginTop: '4px' }}>or drag and drop your file here</div>
                <input ref={fileRef} type="file" accept=".csv" onChange={handleFileChange} style={{ display: 'none' }} />
              </div>

              {/* Column guide */}
              <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '12px', padding: '16px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#166534', marginBottom: '8px' }}>📋 Expected Columns</div>
                <div style={{ fontSize: '12px', color: '#15803D', lineHeight: 1.8 }}>
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px', fontWeight: 600 }}>name</code> (required),{' '}
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>class</code>,{' '}
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>section</code>,{' '}
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>admission_number</code>,{' '}
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>parent_name</code>,{' '}
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>parent_phone</code>,{' '}
                  <code style={{ background: '#DCFCE7', padding: '2px 6px', borderRadius: '4px' }}>gender</code>
                </div>
              </div>

              <button onClick={downloadSample} style={{ alignSelf: 'flex-start', padding: '8px 16px', borderRadius: '8px', border: '1px solid #E2E8F0', background: '#fff', fontSize: '12px', fontWeight: 600, cursor: 'pointer', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Download size={14} /> Download Sample CSV
              </button>
            </div>
          )}

          {step === 'preview' && (
            <div>
              <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ background: '#F8FAFC' }}>
                      <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: '#64748B', fontSize: '11px', textTransform: 'uppercase' }}>#</th>
                      {headers.map(h => (
                        <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 700, color: '#64748B', fontSize: '11px', textTransform: 'uppercase' }}>{h.replace(/_/g, ' ')}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvRows.slice(0, 20).map((row, i) => (
                      <tr key={i} style={{ borderTop: '1px solid #F1F5F9' }}>
                        <td style={{ padding: '8px 14px', color: '#94A3B8', fontWeight: 600 }}>{i + 1}</td>
                        {headers.map(h => (
                          <td key={h} style={{ padding: '8px 14px', color: '#111827' }}>{row[h] || <span style={{ color: '#CBD5E1' }}>—</span>}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {csvRows.length > 20 && (
                <div style={{ textAlign: 'center', padding: '12px', fontSize: '12px', color: '#94A3B8' }}>
                  ... and {csvRows.length - 20} more rows
                </div>
              )}
            </div>
          )}

          {step === 'result' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '20px 0' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: result.failed === 0 ? '#DCFCE7' : '#FEF9C3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {result.failed === 0 ? <CheckCircle size={32} color="#16A34A" /> : <AlertCircle size={32} color="#CA8A04" />}
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#111827' }}>Upload Complete</div>
              <div style={{ display: 'flex', gap: '24px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: '#16A34A' }}>{result.success}</div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>Successful</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '28px', fontWeight: 700, color: result.failed > 0 ? '#DC2626' : '#94A3B8' }}>{result.failed}</div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>Failed</div>
                </div>
              </div>
              {result.errors.length > 0 && (
                <div style={{ width: '100%', maxHeight: '150px', overflowY: 'auto', background: '#FEF2F2', borderRadius: '10px', padding: '12px', fontSize: '12px', color: '#DC2626' }}>
                  {result.errors.map((e, i) => <div key={i} style={{ marginBottom: '4px' }}>• {e}</div>)}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 28px', borderTop: '1px solid #F1F5F9', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          {step === 'upload' && (
            <button onClick={onClose} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#475569' }}>
              Cancel
            </button>
          )}
          {step === 'preview' && (
            <>
              <button onClick={() => { setStep('upload'); setCsvRows([]); setHeaders([]); }} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #E2E8F0', background: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#475569' }}>
                Back
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading}
                style={{
                  padding: '10px 24px', borderRadius: '10px', border: 'none',
                  background: uploading ? '#94A3B8' : 'linear-gradient(135deg, #6366f1, #4f46e5)',
                  color: '#fff', fontSize: '13px', fontWeight: 600, cursor: uploading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 2px 8px rgba(99,102,241,0.3)'
                }}
              >
                {uploading ? `Uploading... (${csvRows.length} students)` : `Import ${csvRows.length} Students`}
              </button>
            </>
          )}
          {step === 'result' && (
            <button onClick={onClose} style={{
              padding: '10px 24px', borderRadius: '10px', border: 'none',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              color: '#fff', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
            }}>
              Done
            </button>
          )}
        </div>
      </div>
      <style>{`@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
};

export default StudentsPage;
