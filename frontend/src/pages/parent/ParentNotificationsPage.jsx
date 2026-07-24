import React, { useState, useEffect } from 'react';
import {
  Bell, Bus, Calendar, MapPin, CheckCircle2, AlertTriangle, RefreshCw,
  Filter, ChevronRight, MessageSquare, Clock
} from 'lucide-react';
import axiosInstance from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';
import { useSocket } from '../../context/SocketContext';

const ParentNotificationsPage = () => {
  const { user } = useAuth();
  const socketObj = useSocket();
  const socket = socketObj?.socket;

  const [notifications, setNotifications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [filter, setFilter] = useState('all');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const [notifRes, annRes] = await Promise.all([
        axiosInstance.get('/api/students-parents/parent-notifications'),
        axiosInstance.get('/api/announcements')
      ]);
      if (notifRes.data?.success) setNotifications(notifRes.data.data || []);
      if (annRes.data?.success) setAnnouncements(annRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch parent notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifications(); }, []);

  // Real-time boarding events
  useEffect(() => {
    if (!socket) return;
    const handleBoarding = (data) => {
      setNotifications(prev => [{
        id: `boarding-live-${Date.now()}`,
        type: 'boarding',
        icon: '🚌',
        title: `${data.studentName} ${data.eventType === 'boarded' ? 'Boarded Bus' : 'Alighted Bus'}`,
        body: `Live update at ${data.swipeTime}`,
        time: new Date().toISOString(),
        color: '#10b981',
        isLive: true
      }, ...prev]);
    };
    const handleNewAnn = (ann) => {
      setAnnouncements(prev => [ann, ...prev]);
    };
    socket.on('student:boarding', handleBoarding);
    socket.on('announcement:new', handleNewAnn);
    return () => {
      socket.off('student:boarding', handleBoarding);
      socket.off('announcement:new', handleNewAnn);
    };
  }, [socket]);

  const getTimeAgo = (timeStr) => {
    const diff = (Date.now() - new Date(timeStr)) / 1000;
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(timeStr).toLocaleDateString();
  };

  const typeFilters = [
    { key: 'all', label: 'All' },
    { key: 'boarding', label: '🚌 RFID Events' },
    { key: 'absence', label: '📅 Absences' },
    { key: 'stop_change', label: '📍 Stop Requests' },
  ];

  const filtered = filter === 'all' ? notifications : notifications.filter(n => n.type === filter);

  const audienceLabel = (item) => {
    if (item.target_audience === 'Primary') return '🧸 Primary Kids';
    if (item.target_audience === 'Secondary') return '🎒 Secondary';
    if (item.target_audience === 'Higher Secondary') return '🎓 Higher Secondary';
    if (item.target_audience === 'Specific Class') return `🏫 Class ${item.target_class}`;
    return '🌐 All Students';
  };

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
                <Bell size={22} />
              </div>
              <div>
                <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: 'white' }}>
                  Notifications & Alerts Center
                </h1>
                <div style={{ fontSize: '13px', color: '#F59E0B', fontWeight: 600, marginTop: '2px' }}>
                  Live RFID boarding scans, absence confirmations & official circulars
                </div>
              </div>
            </div>
          </div>
          <button onClick={fetchNotifications} style={{ padding: '10px 18px', borderRadius: '12px', border: '1px solid rgba(245, 158, 11, 0.4)', backgroundColor: 'rgba(245, 158, 11, 0.12)', color: '#F59E0B', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '13px' }}>
            <RefreshCw size={15} /> Refresh Feed
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', gap: '8px', backgroundColor: 'white', padding: '8px', borderRadius: '14px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          {[
            { key: 'all', label: 'Activity Feed', icon: <Bell size={15} /> },
            { key: 'announcements', label: 'School Notices', icon: <MessageSquare size={15} /> }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1, padding: '10px 16px', borderRadius: '10px', border: 'none',
                fontWeight: 800, fontSize: '14px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
                backgroundColor: activeTab === tab.key ? '#E5A93C' : 'transparent',
                color: activeTab === tab.key ? '#1E2229' : '#64748b',
                boxShadow: activeTab === tab.key ? '0 4px 12px rgba(229,169,60,0.3)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              {tab.icon} {tab.label}
              {tab.key === 'all' && notifications.length > 0 && (
                <span style={{ backgroundColor: '#EF4444', color: 'white', fontSize: '10px', fontWeight: 900, padding: '1px 7px', borderRadius: '10px' }}>
                  {notifications.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
            <RefreshCw className="animate-spin" size={36} color="#D4A017" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontWeight: 600 }}>Loading notifications...</div>
          </div>
        ) : (
          <>
            {/* Activity Feed Tab */}
            {activeTab === 'all' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Type Filter */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {typeFilters.map(f => (
                    <button
                      key={f.key}
                      onClick={() => setFilter(f.key)}
                      style={{
                        padding: '6px 16px', borderRadius: '20px', border: `1px solid ${filter === f.key ? '#D4A017' : '#e2e8f0'}`,
                        backgroundColor: filter === f.key ? 'rgba(212,160,23,0.12)' : 'white',
                        color: filter === f.key ? '#92400E' : '#64748b',
                        fontWeight: 700, fontSize: '12px', cursor: 'pointer'
                      }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {filtered.length === 0 ? (
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '48px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                    <Bell size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#94a3b8' }}>No notifications yet</div>
                    <div style={{ fontSize: '13px', color: '#cbd5e1', marginTop: '6px' }}>RFID scan events and updates will appear here</div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {filtered.map(notif => (
                      <div
                        key={notif.id}
                        style={{
                          backgroundColor: 'white', borderRadius: '16px', padding: '16px 20px',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                          display: 'flex', alignItems: 'center', gap: '16px',
                          borderLeft: `4px solid ${notif.color || '#D4A017'}`,
                          position: 'relative', overflow: 'hidden'
                        }}
                      >
                        {notif.isLive && (
                          <span style={{ position: 'absolute', top: '10px', right: '14px', backgroundColor: '#10b981', color: 'white', fontSize: '9px', fontWeight: 900, padding: '2px 8px', borderRadius: '10px' }}>
                            LIVE
                          </span>
                        )}
                        <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: `${notif.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>
                          {notif.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 800, fontSize: '15px', color: '#1e293b' }}>{notif.title}</div>
                          {notif.body && <div style={{ fontSize: '13px', color: '#64748b', marginTop: '3px' }}>{notif.body}</div>}
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '5px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={11} /> {getTimeAgo(notif.time)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* School Announcements Tab */}
            {activeTab === 'announcements' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {announcements.length === 0 ? (
                  <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '48px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
                    <MessageSquare size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
                    <div style={{ fontSize: '16px', fontWeight: 700, color: '#94a3b8' }}>No announcements posted</div>
                  </div>
                ) : announcements.map(item => (
                  <div key={item.id} style={{ backgroundColor: 'white', borderRadius: '18px', padding: '20px 24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '6px solid #F59E0B' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{
                          padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 800,
                          backgroundColor: item.category === 'Holiday' ? '#FEF3C7' : item.category === 'Emergency' ? '#FEE2E2' : '#E0F2FE',
                          color: item.category === 'Holiday' ? '#B45309' : item.category === 'Emergency' ? '#991B1B' : '#0369A1',
                          border: `1px solid ${item.category === 'Holiday' ? '#FDE68A' : item.category === 'Emergency' ? '#FCA5A5' : '#7DD3FC'}`
                        }}>
                          {item.category === 'Holiday' ? '🌴 Holiday' : item.category === 'Emergency' ? '🚨 Emergency' : item.category === 'Event' ? '🎉 Event' : '📢 Notice'}
                        </span>
                        <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, backgroundColor: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0' }}>
                          {audienceLabel(item)}
                        </span>
                      </div>
                      <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#1E293B', margin: '0 0 8px' }}>{item.title}</h3>
                    <p style={{ fontSize: '14px', color: '#334155', margin: 0, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{item.message}</p>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '10px' }}>
                      Posted by {item.posted_by_name || 'Principal'} ({item.posted_by_role || 'Principal'})
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ParentNotificationsPage;
