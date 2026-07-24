import React, { useState, useEffect } from 'react';
import axiosInstance from '../../api/axios';
import {
  MessageSquare,
  Search,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  Send,
  User,
  Phone,
  GraduationCap,
  X,
  RefreshCw,
  Tag,
  Calendar,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const AdminComplaintsPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [newStatus, setNewStatus] = useState('Resolved');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/students-parents/admin/parent-complaints');
      if (res.data?.success) {
        setComplaints(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const handleOpenModal = (comp) => {
    setSelectedComplaint(comp);
    setAdminResponse(comp.admin_response || '');
    setNewStatus(comp.status === 'Pending' ? 'Resolved' : comp.status);
    setFeedbackMsg({ type: '', text: '' });
  };

  const handleUpdateComplaint = async (e) => {
    e.preventDefault();
    if (!selectedComplaint) return;
    setSubmitting(true);
    setFeedbackMsg({ type: '', text: '' });

    try {
      const res = await axiosInstance.put(
        `/api/students-parents/admin/parent-complaints/${selectedComplaint.id}`,
        { status: newStatus, admin_response: adminResponse }
      );

      if (res.data?.success) {
        setFeedbackMsg({ type: 'success', text: 'Complaint status updated successfully!' });
        setTimeout(() => {
          setSelectedComplaint(null);
          fetchComplaints();
        }, 1200);
      }
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.error || 'Failed to update complaint.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Filter complaints
  const filteredComplaints = complaints.filter(comp => {
    const matchesSearch =
      (comp.subject || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (comp.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (comp.parent_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (comp.student_name || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ? true : (comp.status || '').toLowerCase() === statusFilter.toLowerCase();

    const matchesCategory =
      categoryFilter === 'ALL' ? true : (comp.category || '').toLowerCase() === categoryFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesCategory;
  });

  const counts = {
    total: complaints.length,
    pending: complaints.filter(c => (c.status || '').toLowerCase() === 'pending').length,
    inProgress: complaints.filter(c => (c.status || '').toLowerCase() === 'in progress').length,
    resolved: complaints.filter(c => (c.status || '').toLowerCase() === 'resolved').length
  };

  const getStatusBadge = (status) => {
    const s = (status || 'pending').toLowerCase();
    if (s === 'resolved') {
      return (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700,
          background: '#dcfce7', color: '#15803d'
        }}>
          <CheckCircle size={12} /> Resolved
        </span>
      );
    }
    if (s === 'in progress') {
      return (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: '4px',
          padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700,
          background: '#e0f2fe', color: '#0369a1'
        }}>
          <Clock size={12} /> In Progress
        </span>
      );
    }
    return (
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '4px',
        padding: '4px 10px', borderRadius: '12px', fontSize: '12px', fontWeight: 700,
        background: '#fef3c7', color: '#b45309'
      }}>
        <AlertTriangle size={12} /> Pending
      </span>
    );
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header Banner */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: '24px', flexWrap: 'wrap', gap: '16px'
      }}>
        <div>
          <h1 style={{
            fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)',
            display: 'flex', alignItems: 'center', gap: '10px', margin: 0
          }}>
            <MessageSquare size={26} color="var(--primary)" /> Parent Complaints & Escalations
          </h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px', margin: 0 }}>
            Review, address, and respond to official parent feedback and safety reports.
          </p>
        </div>

        <button
          onClick={fetchComplaints}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border)',
            background: '#fff', color: '#334155', fontWeight: 600, fontSize: '13px', cursor: 'pointer'
          }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div onClick={() => setStatusFilter('ALL')} style={{
          padding: '16px 20px', borderRadius: '12px', background: '#fff', border: statusFilter === 'ALL' ? '2px solid var(--primary)' : '1px solid #e2e8f0',
          cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>Total Complaints</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{counts.total}</div>
        </div>

        <div onClick={() => setStatusFilter('PENDING')} style={{
          padding: '16px 20px', borderRadius: '12px', background: '#fff', border: statusFilter === 'PENDING' ? '2px solid #f59e0b' : '1px solid #e2e8f0',
          cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#b45309', textTransform: 'uppercase' }}>Pending Review</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#b45309', marginTop: '4px' }}>{counts.pending}</div>
        </div>

        <div onClick={() => setStatusFilter('IN PROGRESS')} style={{
          padding: '16px 20px', borderRadius: '12px', background: '#fff', border: statusFilter === 'IN PROGRESS' ? '2px solid #0284c7' : '1px solid #e2e8f0',
          cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#0369a1', textTransform: 'uppercase' }}>In Progress</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#0369a1', marginTop: '4px' }}>{counts.inProgress}</div>
        </div>

        <div onClick={() => setStatusFilter('RESOLVED')} style={{
          padding: '16px 20px', borderRadius: '12px', background: '#fff', border: statusFilter === 'RESOLVED' ? '2px solid #16a34a' : '1px solid #e2e8f0',
          cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>Resolved</div>
          <div style={{ fontSize: '26px', fontWeight: 800, color: '#15803d', marginTop: '4px' }}>{counts.resolved}</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center',
        background: '#fff', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0', marginBottom: '20px'
      }}>
        {/* Search */}
        <div style={{ flex: '1 1 240px', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            type="text"
            placeholder="Search by parent, student, or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%', padding: '9px 12px 9px 36px', borderRadius: '8px',
              border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none'
            }}
          />
        </div>

        {/* Category Filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Tag size={15} color="#64748b" />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: '9px 12px', borderRadius: '8px', border: '1px solid #cbd5e1',
              fontSize: '13px', color: '#334155', background: '#fff', outline: 'none'
            }}
          >
            <option value="ALL">All Categories</option>
            <option value="Safety">Safety</option>
            <option value="Behavior">Driver / Attendant Behavior</option>
            <option value="Route / Timing">Route & Delays</option>
            <option value="Vehicle Condition">Vehicle Condition</option>
            <option value="General">General Feedback</option>
          </select>
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 12px' }} />
          <div>Loading parent complaints...</div>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '48px', background: '#fff',
          borderRadius: '12px', border: '1px solid #e2e8f0', color: '#94a3b8'
        }}>
          <MessageSquare size={36} style={{ margin: '0 auto 12px', color: '#cbd5e1' }} />
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#475569' }}>No complaints found</div>
          <div style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px' }}>Try adjusting your filters or search term.</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredComplaints.map(comp => (
            <div
              key={comp.id}
              onClick={() => handleOpenModal(comp)}
              style={{
                background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0',
                padding: '20px', cursor: 'pointer', transition: 'all 0.15s ease-in-out',
                boxShadow: '0 2px 6px rgba(0,0,0,0.02)'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: '1 1 300px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span style={{
                      padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                      background: '#f1f5f9', color: '#475569', textTransform: 'uppercase'
                    }}>
                      {comp.category || 'General'}
                    </span>
                    {getStatusBadge(comp.status)}
                    <span style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={12} /> {new Date(comp.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>
                    {comp.subject}
                  </h3>

                  <p style={{ fontSize: '13px', color: '#475569', margin: 0, lineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {comp.description}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={13} color="var(--primary)" /> {comp.parent_name || 'Parent'}
                  </div>
                  {comp.student_name && (
                    <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <GraduationCap size={13} /> {comp.student_name}
                    </div>
                  )}
                  <div style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px', marginTop: '4px' }}>
                    Respond <ChevronRight size={14} />
                  </div>
                </div>
              </div>

              {comp.admin_response && (
                <div style={{
                  marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed #e2e8f0',
                  fontSize: '12px', color: '#1e293b', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px'
                }}>
                  <strong style={{ color: '#0369a1' }}>Principal/Admin Response:</strong> {comp.admin_response}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Complaint Details & Response Modal */}
      {selectedComplaint && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '16px'
        }}>
          <div style={{
            background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '600px',
            maxHeight: '90vh', overflowY: 'auto', padding: '24px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                Review Complaint & Respond
              </h2>
              <button
                onClick={() => setSelectedComplaint(null)}
                style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Complaint Header Info */}
            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#0284c7', background: '#e0f2fe', padding: '2px 8px', borderRadius: '6px' }}>
                  {selectedComplaint.category || 'General'}
                </span>
                {getStatusBadge(selectedComplaint.status)}
              </div>

              <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: '0 0 8px' }}>
                {selectedComplaint.subject}
              </h3>
              <p style={{ fontSize: '13px', color: '#334155', lineHeight: 1.5, margin: 0, whiteSpace: 'pre-wrap' }}>
                {selectedComplaint.description}
              </p>

              <div style={{ display: 'flex', gap: '16px', marginTop: '14px', paddingTop: '10px', borderTop: '1px solid #e2e8f0', fontSize: '12px', color: '#64748b' }}>
                <div><strong>Parent:</strong> {selectedComplaint.parent_name || 'Parent'} ({selectedComplaint.parent_phone || 'No phone'})</div>
                {selectedComplaint.student_name && (
                  <div><strong>Student:</strong> {selectedComplaint.student_name}</div>
                )}
              </div>
            </div>

            {/* Response Form */}
            <form onSubmit={handleUpdateComplaint}>
              {feedbackMsg.text && (
                <div style={{
                  padding: '10px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '14px',
                  background: feedbackMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                  color: feedbackMsg.type === 'success' ? '#15803d' : '#b91c1c'
                }}>
                  {feedbackMsg.text}
                </div>
              )}

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Update Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '8px',
                    border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none'
                  }}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Dismissed">Dismissed</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                  Official Response / Resolution Note
                </label>
                <textarea
                  rows={4}
                  placeholder="Enter response to parent..."
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: '8px',
                    border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'vertical'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setSelectedComplaint(null)}
                  style={{
                    padding: '9px 16px', borderRadius: '8px', border: '1px solid #cbd5e1',
                    background: '#fff', color: '#475569', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '6px',
                    padding: '9px 20px', borderRadius: '8px', border: 'none',
                    background: 'var(--primary)', color: '#000', fontSize: '13px', fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  <Send size={14} /> {submitting ? 'Saving...' : 'Save & Respond'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComplaintsPage;
