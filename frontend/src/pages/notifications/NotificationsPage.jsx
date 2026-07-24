import React, { useState, useEffect } from 'react';
import { Search, Bell, AlertTriangle, ShieldAlert, CheckCircle, Info, Plus, Megaphone, Calendar, X, Trash2, Users } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import axiosInstance from '../../api/axios';

const NotificationsPage = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State for Principal / Admin
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('Holiday');
  const [priority, setPriority] = useState('Normal');
  const [targetAudience, setTargetAudience] = useState('All');
  const [targetClass, setTargetClass] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const isStaff = ['principal', 'school_admin', 'dealer', 'superadmin'].includes(user?.role);

  const fetchAnnouncements = () => {
    setLoading(true);
    axiosInstance.get('/api/announcements')
      .then(res => {
        if (res.data && res.data.success) {
          setAnnouncements(res.data.data || []);
        }
      })
      .catch(err => console.error('Error fetching announcements:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    try {
      setSubmitting(true);
      const res = await axiosInstance.post('/api/announcements', {
        title,
        message,
        category,
        priority,
        target_audience: targetAudience,
        target_class: targetAudience === 'Specific Class' ? targetClass : null
      });

      if (res.data && res.data.success) {
        setSuccessMsg('Announcement published successfully to target audience!');
        setTimeout(() => {
          setShowModal(false);
          setSuccessMsg('');
          setTitle('');
          setMessage('');
          setCategory('Holiday');
          setTargetAudience('All');
          setTargetClass('');
          fetchAnnouncements();
        }, 1200);
      }
    } catch (err) {
      console.error('Failed to post announcement:', err);
      alert(err.response?.data?.error || 'Failed to publish announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id, annTitle) => {
    if (!window.confirm(`Delete announcement "${annTitle}"?`)) return;
    try {
      await axiosInstance.delete(`/api/announcements/${id}`);
      setAnnouncements(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      console.error('Delete announcement error:', err);
      alert(err.response?.data?.error || 'Failed to delete announcement');
    }
  };

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            School Announcements & Circulars
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Official notices, holiday updates, and targeted grade-level announcements from the Principal.
          </p>
        </div>

        {isStaff && (
          <button 
            onClick={() => setShowModal(true)}
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px', fontWeight: 700 }}
          >
            <Plus size={18} /> Post New Announcement
          </button>
        )}
      </div>

      {/* Announcements List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {loading ? (
          <div className="premium-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading announcements...
          </div>
        ) : announcements.length === 0 ? (
          <div className="premium-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No announcements or holiday notices relevant to your student's grade level.
          </div>
        ) : (
          announcements.map(item => {
            const isHoliday = item.category === 'Holiday';
            const isEmergency = item.category === 'Emergency';
            const isEvent = item.category === 'Event';

            const audienceLabel = 
              item.target_audience === 'Primary' ? '🧸 Primary Kids Only (Nursery - Class 5)' :
              item.target_audience === 'Secondary' ? '🎒 Secondary Students (Class 6 - 10)' :
              item.target_audience === 'Higher Secondary' ? '🎓 Higher Secondary (Class 11 - 12)' :
              item.target_audience === 'Specific Class' ? `🏫 Class: ${item.target_class || 'Specific Class'}` :
              '🌐 All Students & Parents';

            return (
              <div 
                key={item.id}
                className="premium-card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  borderLeft: `5px solid ${isEmergency ? '#ef4444' : isHoliday ? '#f59e0b' : isEvent ? '#8b5cf6' : '#3b82f6'}`
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '42px', height: '42px', borderRadius: '12px',
                      background: isEmergency ? 'rgba(239, 68, 68, 0.12)' : isHoliday ? 'rgba(245, 158, 11, 0.12)' : isEvent ? 'rgba(139, 92, 246, 0.12)' : 'rgba(59, 130, 246, 0.12)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: isEmergency ? '#ef4444' : isHoliday ? '#d97706' : isEvent ? '#8b5cf6' : '#2563eb'
                    }}>
                      {isHoliday ? <Calendar size={22} /> : isEmergency ? <ShieldAlert size={22} /> : <Megaphone size={22} />}
                    </div>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="badge" style={{
                          backgroundColor: isHoliday ? '#fef3c7' : isEmergency ? '#fee2e2' : isEvent ? '#f3e8ff' : '#e0f2fe',
                          color: isHoliday ? '#b45309' : isEmergency ? '#991b1b' : isEvent ? '#6b21a8' : '#0369a1',
                          fontWeight: 800,
                          fontSize: '11px'
                        }}>
                          {isHoliday ? '🌴 Holiday Notice' : isEmergency ? '🚨 Emergency' : isEvent ? '🎉 School Event' : '📢 General Notice'}
                        </span>

                        <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#475569', fontWeight: 700, fontSize: '11px', border: '1px solid #e2e8f0' }}>
                          {audienceLabel}
                        </span>

                        <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                          {item.title}
                        </h3>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        Posted by <b>{item.posted_by_name || 'Principal'}</b> ({item.posted_by_role || 'Principal'}) • {new Date(item.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {isStaff && (
                    <button
                      onClick={() => handleDeleteAnnouncement(item.id, item.title)}
                      className="btn-ghost"
                      style={{ padding: '6px', color: '#ef4444' }}
                      title="Delete Announcement"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

                <p style={{ fontSize: '14px', color: 'var(--text-primary)', margin: 0, lineHeight: 1.6, whiteSpace: 'pre-line', fontWeight: 400, paddingLeft: '54px' }}>
                  {item.message}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* Create Announcement Modal for Principal / Admin */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px 32px', maxWidth: '640px', width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(212, 160, 23, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Megaphone size={22} />
                </div>
                <div>
                  <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                    Publish School Announcement
                  </h2>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Post a holiday update, event, or notice for all or targeted student groups.
                  </div>
                </div>
              </div>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }}>
                <X size={22} />
              </button>
            </div>

            {successMsg && (
              <div style={{ backgroundColor: '#ecfdf5', color: '#047857', padding: '14px 18px', borderRadius: '12px', marginBottom: '20px', fontWeight: 600, fontSize: '14px', border: '1px solid #a7f3d0' }}>
                ✓ {successMsg}
              </div>
            )}

            <form onSubmit={handleCreateAnnouncement} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="input-label" style={{ fontWeight: 700, color: '#334155' }}>Announcement Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Primary Classes Holiday Tomorrow / Independence Day Circular"
                  className="input-field"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* Target Audience Selector */}
              <div>
                <label className="input-label" style={{ fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Users size={16} color="#D4A017" /> Target Student Group (Audience) *
                </label>
                <select 
                  className="input-field" 
                  value={targetAudience} 
                  onChange={e => setTargetAudience(e.target.value)}
                  style={{ fontWeight: 600, color: '#0f172a' }}
                >
                  <option value="All">🌐 All Students & Parents (School Wide)</option>
                  <option value="Primary">🧸 Primary Kids Only (Nursery - Class 5)</option>
                  <option value="Secondary">🎒 Secondary Students Only (Class 6 - 10)</option>
                  <option value="Higher Secondary">🎓 Higher Secondary Only (Class 11 - 12)</option>
                  <option value="Specific Class">🏫 Specific Class / Section</option>
                </select>
              </div>

              {targetAudience === 'Specific Class' && (
                <div>
                  <label className="input-label" style={{ fontWeight: 700, color: '#334155' }}>Target Class Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Class 6 or Class 6-A"
                    className="input-field"
                    value={targetClass}
                    onChange={e => setTargetClass(e.target.value)}
                    required
                  />
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label className="input-label" style={{ fontWeight: 700, color: '#334155' }}>Category</label>
                  <select className="input-field" value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="Holiday">🌴 Holiday Notice</option>
                    <option value="Notice">📢 General Notice</option>
                    <option value="Event">🎉 School Event</option>
                    <option value="Emergency">🚨 Emergency Alert</option>
                  </select>
                </div>

                <div>
                  <label className="input-label" style={{ fontWeight: 700, color: '#334155' }}>Priority Level</label>
                  <select className="input-field" value={priority} onChange={e => setPriority(e.target.value)}>
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="input-label" style={{ fontWeight: 700, color: '#334155' }}>Message Content *</label>
                <textarea
                  rows="4"
                  placeholder="Type the announcement message here..."
                  className="input-field"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  required
                  style={{ borderRadius: '12px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowModal(false)}
                  style={{ padding: '10px 20px', borderRadius: '10px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={submitting}
                  style={{ padding: '10px 24px', borderRadius: '10px', fontWeight: 700 }}
                >
                  {submitting ? 'Publishing...' : 'Publish Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
