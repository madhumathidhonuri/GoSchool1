import React, { useState, useEffect } from 'react';
import {
  MessageSquare, Plus, CheckCircle2, Clock, XCircle, AlertTriangle,
  RefreshCw, ChevronDown, ChevronUp, Send
} from 'lucide-react';
import axiosInstance from '../../api/axios';

const CATEGORIES = ['Driver Behavior', 'Bus Delay', 'Stop Issue', 'RFID Not Working', 'Attendant Concern', 'Route Issue', 'General'];

const ParentComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [children, setChildren] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  const [form, setForm] = useState({
    student_id: '', category: 'General', subject: '', description: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const [compRes, childRes] = await Promise.all([
        axiosInstance.get('/api/students-parents/parent-complaints'),
        axiosInstance.get('/api/students-parents/parent-children')
      ]);
      if (compRes.data?.success) setComplaints(compRes.data.data || []);
      if (childRes.data?.success) setChildren(childRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;
    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await axiosInstance.post('/api/students-parents/parent-complaints', form);
      if (res.data?.success) {
        setSuccessMsg('Your complaint has been submitted. School admin will respond shortly.');
        setShowForm(false);
        setForm({ student_id: '', category: 'General', subject: '', description: '' });
        fetchComplaints();
        setTimeout(() => setSuccessMsg(''), 4000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusConfig = {
    'Pending': { color: '#F59E0B', bg: '#FFFBEB', icon: <Clock size={14} />, label: 'Pending Review' },
    'In Progress': { color: '#3b82f6', bg: '#EFF6FF', icon: <RefreshCw size={14} />, label: 'In Progress' },
    'Resolved': { color: '#10b981', bg: '#ECFDF5', icon: <CheckCircle2 size={14} />, label: 'Resolved' },
    'Rejected': { color: '#ef4444', bg: '#FEF2F2', icon: <XCircle size={14} />, label: 'Rejected' },
  };

  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'inherit', boxSizing: 'border-box' };
  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' };

  return (
    <div className="animate-fade-in" style={{ padding: '20px', backgroundColor: '#F8F9FC', minHeight: '100vh', margin: '-24px' }}>
      <div style={{ maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>

        {/* Header Hero Banner */}
        <div style={{
          background: 'linear-gradient(135deg, #1E2229 0%, #2B2B2B 100%)',
          borderRadius: '20px',
          padding: '22px 26px',
          color: 'white',
          boxShadow: '0 12px 28px rgba(0, 0, 0, 0.18)',
          border: '1px solid rgba(212, 160, 23, 0.3)',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#F59E0B', border: '1px solid rgba(245, 158, 11, 0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageSquare size={22} />
              </div>
              <div>
                <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: 'white' }}>
                  Transport Feedback & Support Desk
                </h1>
                <div style={{ fontSize: '13px', color: '#F59E0B', fontWeight: 600, marginTop: '2px' }}>
                  Report issues directly to school transport administration with status tracking
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={() => { setShowForm(v => !v); setErrorMsg(''); setSuccessMsg(''); }}
            style={{ padding: '10px 20px', borderRadius: '12px', border: 'none', backgroundColor: '#E5A93C', color: '#1E2229', fontWeight: 800, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '7px', boxShadow: '0 4px 16px rgba(229,169,60,0.35)' }}
          >
            <Plus size={16} /> New Complaint
          </button>
        </div>

        {/* Success/Error */}
        {successMsg && (
          <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '14px 20px', borderRadius: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #bbf7d0' }}>
            <CheckCircle2 size={18} /> {successMsg}
          </div>
        )}

        {/* New Complaint Form */}
        {showForm && (
          <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '28px 32px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '2px solid rgba(229,169,60,0.3)' }}>
            <h2 style={{ fontSize: '17px', fontWeight: 800, margin: '0 0 22px', color: '#0f172a' }}>Submit New Complaint / Feedback</h2>
            {errorMsg && <div style={{ backgroundColor: '#fef2f2', color: '#991b1b', padding: '12px 16px', borderRadius: '10px', fontWeight: 700, marginBottom: '16px' }}>⚠️ {errorMsg}</div>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={labelStyle}>Related Child</label>
                  <select value={form.student_id} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))} style={inputStyle}>
                    <option value="">General (No specific child)</option>
                    {children.map(c => <option key={c.id} value={c.id}>{c.name} (Class {c.class}-{c.section})</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={inputStyle} required>
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Subject *</label>
                <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} required style={inputStyle} placeholder="Brief description of the issue" />
              </div>
              <div>
                <label style={labelStyle}>Description *</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} required rows={4} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Provide full details: date, time, what happened, bus number, driver name etc." />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontWeight: 700, cursor: 'pointer', color: '#64748b' }}>Cancel</button>
                <button type="submit" disabled={submitting} style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', backgroundColor: '#E5A93C', color: '#1E2229', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Complaints List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px' }}>
            <RefreshCw className="animate-spin" size={36} color="#D4A017" style={{ margin: '0 auto 12px' }} />
          </div>
        ) : complaints.length === 0 ? (
          <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '60px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <MessageSquare size={52} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
            <div style={{ fontSize: '17px', fontWeight: 700, color: '#94a3b8' }}>No complaints submitted yet</div>
            <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '6px' }}>Your complaints will appear here once submitted</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#64748b' }}>
              {complaints.length} complaint{complaints.length !== 1 ? 's' : ''} submitted
            </div>
            {complaints.map(comp => {
              const cfg = statusConfig[comp.status] || statusConfig['Pending'];
              const isExpanded = expandedId === comp.id;
              return (
                <div key={comp.id} style={{ backgroundColor: 'white', borderRadius: '18px', padding: '20px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', border: '1px solid #f1f5f9', cursor: 'pointer' }}
                  onClick={() => setExpandedId(isExpanded ? null : comp.id)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                      <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: cfg.bg, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {cfg.icon}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '15px', color: '#1e293b' }}>{comp.subject}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                          <span>{comp.category}</span>
                          {comp.student_name && <span>• For: {comp.student_name}</span>}
                          <span>• {new Date(comp.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 800, backgroundColor: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}30` }}>
                        {cfg.icon} {cfg.label}
                      </span>
                      {isExpanded ? <ChevronUp size={16} color="#94a3b8" /> : <ChevronDown size={16} color="#94a3b8" />}
                    </div>
                  </div>

                  {isExpanded && (
                    <div style={{ marginTop: '18px', paddingTop: '18px', borderTop: '1px solid #f1f5f9' }}>
                      <div style={{ fontSize: '13px', color: '#334155', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                        {comp.description}
                      </div>
                      {comp.admin_response && (
                        <div style={{ marginTop: '16px', padding: '14px 18px', backgroundColor: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
                          <div style={{ fontSize: '11px', fontWeight: 800, color: '#166534', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>✉️ Admin Response</div>
                          <div style={{ fontSize: '13px', color: '#166534', lineHeight: 1.6 }}>{comp.admin_response}</div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentComplaintsPage;
