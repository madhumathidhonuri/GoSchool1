import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, Bus, MapPin, Phone, Clock, ShieldCheck, CheckCircle2, 
  AlertTriangle, Radio, Navigation, RefreshCw, Bell, Sparkles, Shield,
  Calendar, History, X, Megaphone, QrCode, CreditCard, Send, FileText, Check,
  TrendingUp, BarChart2, Star, ChevronRight, Printer, MessageSquare
} from 'lucide-react';
import axiosInstance from '../../api/axios';
import { useSocket } from '../../context/SocketContext';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Bus Marker Icon
const busIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3448/3448339.png',
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  popupAnchor: [0, -35]
});

// Stop Marker Icon
const stopIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -28]
});

const ParentDashboardPage = () => {
  const navigate = useNavigate();
  const [children, setChildren] = useState([]);
  const [selectedChildIndex, setSelectedChildIndex] = useState(0);
  const [parentInfo, setParentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [announcements, setAnnouncements] = useState([]);

  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  const socketObj = useSocket();
  const socket = socketObj?.socket;
  // Absence Modal state
  const [showAbsenceModal, setShowAbsenceModal] = useState(false);
  const [absenceDate, setAbsenceDate] = useState(new Date().toISOString().split('T')[0]);
  const [absenceTripType, setAbsenceTripType] = useState('all');
  const [absenceReason, setAbsenceReason] = useState('');
  const [absenceSubmitting, setAbsenceSubmitting] = useState(false);
  const [absenceSuccessMsg, setAbsenceSuccessMsg] = useState('');

  // History Modal state
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyData, setHistoryData] = useState({ boarding_logs: [], absences: [] });
  const [historyLoading, setHistoryLoading] = useState(false);

  // Digital Bus Pass Modal state
  const [showBusPassModal, setShowBusPassModal] = useState(false);

  // Stop Change Request Modal state
  const [showStopChangeModal, setShowStopChangeModal] = useState(false);
  const [requestedStopName, setRequestedStopName] = useState('');
  const [stopStartDate, setStopStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [stopEndDate, setStopEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [stopReason, setStopReason] = useState('');
  const [stopSubmitting, setStopSubmitting] = useState(false);
  const [stopSuccessMsg, setStopSuccessMsg] = useState('');

  const handleStopChangeSubmit = async (e) => {
    e.preventDefault();
    if (!currentChild) return;
    try {
      setStopSubmitting(true);
      const res = await axiosInstance.post('/api/students-parents/stop-change-request', {
        student_id: currentChild.id,
        requested_stop_name: requestedStopName,
        start_date: stopStartDate,
        end_date: stopEndDate,
        reason: stopReason
      });
      if (res.data && res.data.success) {
        setStopSuccessMsg('Stop change request submitted to school administration!');
        setTimeout(() => {
          setShowStopChangeModal(false);
          setStopSuccessMsg('');
          setRequestedStopName('');
          setStopReason('');
          fetchData();
        }, 1500);
      }
    } catch (err) {
      console.error('Stop change request error:', err);
      alert(err.response?.data?.error || 'Failed to submit request');
    } finally {
      setStopSubmitting(false);
    }
  };

  const handleMarkAbsence = async (e) => {
    e.preventDefault();
    if (!currentChild) return;
    try {
      setAbsenceSubmitting(true);
      const res = await axiosInstance.post('/api/students-parents/absence', {
        student_id: currentChild.id,
        absence_date: absenceDate,
        trip_type: absenceTripType,
        reason: absenceReason
      });
      if (res.data.success) {
        setAbsenceSuccessMsg('Absence marked successfully!');
        setTimeout(() => {
          setShowAbsenceModal(false);
          setAbsenceSuccessMsg('');
          setAbsenceReason('');
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to mark absence:', err);
      alert(err.response?.data?.error || 'Failed to mark absence');
    } finally {
      setAbsenceSubmitting(false);
    }
  };

  const handleFetchHistory = async () => {
    if (!currentChild) return;
    try {
      setShowHistoryModal(true);
      setHistoryLoading(true);
      const res = await axiosInstance.get(`/api/students-parents/student-history/${currentChild.id}`);
      if (res.data.success) {
        setHistoryData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch student history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Fetch children data
  const fetchData = async () => {
    try {
      setLoading(true);
      let res;
      try {
        res = await axiosInstance.get('/api/students-parents/parent-children');
      } catch (err1) {
        try {
          res = await axiosInstance.get('/api/parents/children');
        } catch (err2) {
          res = await axiosInstance.get('/api/parent-children');
        }
      }

      if (res.data && res.data.success) {
        setChildren(res.data.data || []);
        setParentInfo(res.data.parent || null);
        if (res.data.data && res.data.data.length > 0) {
          const firstChild = res.data.data[0];
          if (firstChild.bus_lat && firstChild.bus_lng) {
            setLiveLocation({
              lat: Number(firstChild.bus_lat),
              lng: Number(firstChild.bus_lng),
              speed: Number(firstChild.bus_speed || 0),
              isOnline: Boolean(firstChild.bus_is_online)
            });
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch parent children data:', err);
      setError('Unable to load child information. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    // Fetch school announcements & holiday notices
    axiosInstance.get('/api/announcements')
      .then(res => {
        if (res.data && res.data.success) {
          setAnnouncements(res.data.data || []);
        }
      })
      .catch(err => console.error('Failed to fetch announcements:', err));
  }, []);

  // Listen to real-time new announcements
  useEffect(() => {
    if (!socket) return;
    const handleNewAnnouncement = (newAnn) => {
      setAnnouncements(prev => [newAnn, ...prev]);
    };
    socket.on('announcement:new', handleNewAnnouncement);
    return () => socket.off('announcement:new', handleNewAnnouncement);
  }, [socket]);

  const currentChild = children[selectedChildIndex] || null;

  // Sync live location whenever selected child changes
  useEffect(() => {
    if (currentChild) {
      if (currentChild.bus_lat && currentChild.bus_lng && Number(currentChild.bus_lat) !== 0) {
        setLiveLocation({
          lat: Number(currentChild.bus_lat),
          lng: Number(currentChild.bus_lng),
          speed: Number(currentChild.bus_speed || 0),
          isOnline: Boolean(currentChild.bus_is_online)
        });
      } else {
        setLiveLocation(null);
      }
    }
  }, [selectedChildIndex, currentChild?.id]);

  // Listen to WebSocket telemetry for current child's bus
  useEffect(() => {
    if (!socket || !currentChild || !currentChild.vehicle_imei) return;

    const handleGpsLocation = (data) => {
      if (data && String(data.imei) === String(currentChild.vehicle_imei)) {
        const lat = Number(data.lat || data.latitude);
        const lng = Number(data.lng || data.longitude);
        const speed = Number(data.speed || 0);

        if (!isNaN(lat) && !isNaN(lng) && lat !== 0 && lng !== 0) {
          setLiveLocation({ lat, lng, speed, isOnline: true });
          setLastUpdated(new Date());
        }
      }
    };

    socket.on('gps:location', handleGpsLocation);
    socket.on('telemetry', handleGpsLocation);

    return () => {
      socket.off('gps:location', handleGpsLocation);
      socket.off('telemetry', handleGpsLocation);
    };
  }, [socket, currentChild]);

  // Leaflet Map Initialization
  useEffect(() => {
    if (!mapRef.current) return;

    const initialLat = liveLocation?.lat || (currentChild?.pickup_stop_lat ? Number(currentChild.pickup_stop_lat) : 17.3850);
    const initialLng = liveLocation?.lng || (currentChild?.pickup_stop_lng ? Number(currentChild.pickup_stop_lng) : 78.4867);

    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, { zoomControl: false }).setView([initialLat, initialLng], 14);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Remove old marker if any
    if (markerRef.current) {
      map.removeLayer(markerRef.current);
    }

    if (liveLocation && liveLocation.lat && liveLocation.lng) {
      const marker = L.marker([liveLocation.lat, liveLocation.lng], { icon: busIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; padding: 4px;">
            <b style="color: #D4A017;">${currentChild?.vehicle_name || 'School Bus'}</b><br/>
            Speed: ${liveLocation.speed} km/h<br/>
            Status: ${liveLocation.isOnline ? '🟢 Live' : '⚪ Offline'}
          </div>
        `);
      markerRef.current = marker;
      map.panTo([liveLocation.lat, liveLocation.lng]);
    } else if (currentChild?.pickup_stop_lat && Number(currentChild.pickup_stop_lat) !== 0) {
      const pLat = Number(currentChild.pickup_stop_lat);
      const pLng = Number(currentChild.pickup_stop_lng);
      L.marker([pLat, pLng], { icon: stopIcon })
        .addTo(map)
        .bindPopup(`<b>Pickup Stop:</b> ${currentChild.pickup_stop_name}`);
      map.panTo([pLat, pLng]);
    }
  }, [liveLocation, currentChild]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh', flexDirection: 'column', gap: '16px' }}>
        <RefreshCw className="animate-spin" size={36} color="#D4A017" />
        <div style={{ color: '#64748b', fontSize: '15px', fontWeight: 600 }}>Loading Parent Portal...</div>
      </div>
    );
  }

  if (error || children.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '32px', backgroundColor: 'white', borderRadius: '20px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', textAlign: 'center' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#fef2f2', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <AlertTriangle size={32} />
        </div>
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', margin: '0 0 8px' }}>No Linked Children Found</h2>
        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px' }}>
          {error || 'No student records are currently associated with your parent account. Please contact your school administrator.'}
        </p>
        <button onClick={fetchData} className="btn-primary" style={{ padding: '10px 24px', borderRadius: '10px' }}>
          Refresh Portal
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ padding: '20px', backgroundColor: '#F8F9FC', minHeight: '100vh', margin: '-24px' }}>
      <div style={{ maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        
        {/* Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', backgroundColor: 'white', padding: '16px 22px', borderRadius: '18px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(212, 160, 23, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D4A017' }}>
                <Sparkles size={20} />
              </div>
              <h1 style={{ fontSize: '22px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                Welcome, {parentInfo?.name || 'Parent'}
              </h1>
            </div>
            <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
              Track your child's school bus location, attendance, and estimated arrival times in real time.
            </div>
          </div>

          {/* Child Tabs / Switcher */}
          {children.length > 1 && (
            <div style={{ display: 'flex', gap: '8px', backgroundColor: '#f1f5f9', padding: '6px', borderRadius: '12px' }}>
              {children.map((child, idx) => (
                <button
                  key={child.id}
                  onClick={() => setSelectedChildIndex(idx)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '13px',
                    cursor: 'pointer',
                    backgroundColor: selectedChildIndex === idx ? '#E5A93C' : 'transparent',
                    color: selectedChildIndex === idx ? '#1E2229' : '#64748b',
                    boxShadow: selectedChildIndex === idx ? '0 2px 8px rgba(229, 169, 60, 0.3)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {child.name} ({child.class}-{child.section})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Principal Announcements & Holiday Notices Banner */}
        {announcements.length > 0 && (
          <div style={{ backgroundColor: 'white', padding: '18px 24px', borderRadius: '18px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '6px solid #F59E0B' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
              <div style={{ width: '38px', height: '38px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Megaphone size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                  School Announcements & Holiday Notices
                </h3>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                  Official notices & circulars published by the Principal / School Administration
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {announcements.map(item => {
                const audienceLabel = 
                  item.target_audience === 'Primary' ? '🧸 Primary Kids Only (Nursery - Class 5)' :
                  item.target_audience === 'Secondary' ? '🎒 Secondary Students (Class 6 - 10)' :
                  item.target_audience === 'Higher Secondary' ? '🎓 Higher Secondary (Class 11 - 12)' :
                  item.target_audience === 'Specific Class' ? `🏫 Class: ${item.target_class || 'Specific Class'}` :
                  '🌐 All Students & Parents';

                return (
                  <div key={item.id} style={{ backgroundColor: '#FFFBEB', border: '1px solid #FEF3C7', padding: '14px 18px', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                        <span style={{ 
                          padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800,
                          backgroundColor: item.category === 'Holiday' ? '#FEF3C7' : item.category === 'Emergency' ? '#FEE2E2' : '#E0F2FE',
                          color: item.category === 'Holiday' ? '#B45309' : item.category === 'Emergency' ? '#991B1B' : '#0369A1',
                          border: `1px solid ${item.category === 'Holiday' ? '#FDE68A' : item.category === 'Emergency' ? '#FCA5A5' : '#7DD3FC'}`
                        }}>
                          {item.category === 'Holiday' ? '🌴 Holiday Notice' : item.category === 'Emergency' ? '🚨 Emergency' : item.category === 'Event' ? '🎉 Event' : '📢 Notice'}
                        </span>

                        <span style={{ padding: '3px 8px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, backgroundColor: '#F1F5F9', color: '#475569', border: '1px solid #E2E8F0' }}>
                          {audienceLabel}
                        </span>

                        <h4 style={{ fontSize: '15px', fontWeight: 800, margin: 0, color: '#1E293B' }}>{item.title}</h4>
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                        Posted by {item.posted_by_name || 'Principal'} ({item.posted_by_role || 'Principal'}) • {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: '#334155', margin: 0, lineHeight: 1.4, whiteSpace: 'pre-line', fontWeight: 500 }}>
                      {item.message}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Selected Child Summary Banner (Luxurious Charcoal & Gold Accent Layout) */}
        <div style={{ 
          background: 'linear-gradient(135deg, #1E2229 0%, #2B2B2B 100%)', 
          borderRadius: '20px', 
          padding: '22px 26px', 
          color: 'white', 
          boxShadow: '0 12px 28px rgba(0, 0, 0, 0.18)', 
          border: '1px solid rgba(212, 160, 23, 0.3)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px'
        }}>
          {/* Top Row: Student Profile & Action Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            {/* Student Profile Info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px' }}>
              <div style={{ 
                width: '60px', 
                height: '60px', 
                minWidth: '60px',
                minHeight: '60px',
                borderRadius: '50%', 
                backgroundColor: 'rgba(245, 158, 11, 0.18)', 
                border: '2px solid #F59E0B', 
                color: '#F59E0B', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                fontSize: '26px', 
                fontWeight: 900,
                lineHeight: '1',
                textAlign: 'center',
                flexShrink: 0,
                boxShadow: '0 4px 16px rgba(245, 158, 11, 0.25)'
              }}>
                <span style={{ display: 'block', lineHeight: '1', textAlign: 'center', margin: 0, padding: 0 }}>
                  {(currentChild?.name || 'S').trim().charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'white', margin: 0 }}>{currentChild.name}</h2>
                  <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800, backgroundColor: 'rgba(74, 222, 128, 0.15)', color: '#4ADE80', border: '1px solid rgba(74, 222, 128, 0.3)', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                    <CheckCircle2 size={13} /> Active Student
                  </span>
                  {/* Today's Trip Status Badge */}
                  {(() => {
                    const ts = currentChild.trip_status;
                    const cfg = {
                      boarded_morning: { label: '🚌 On Morning Bus', color: '#10b981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)' },
                      at_school: { label: '🏫 At School', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)' },
                      boarded_evening: { label: '🚌 Heading Home', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)' },
                      reached_home: { label: '🏠 Reached Home', color: '#10b981', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)' },
                      not_scanned: { label: '⚪ Not Scanned Yet', color: '#94a3b8', bg: 'rgba(148,163,184,0.15)', border: 'rgba(148,163,184,0.3)' }
                    };
                    const c = cfg[ts] || cfg.not_scanned;
                    return (
                      <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 800, backgroundColor: c.bg, color: c.color, border: `1px solid ${c.border}`, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        {c.label}
                      </span>
                    );
                  })()}
                </div>
                <div style={{ fontSize: '13px', color: '#F59E0B', fontWeight: 600, marginTop: '4px' }}>
                  Class {currentChild.class}-{currentChild.section} • Roll #{currentChild.admission_number}
                </div>
              </div>
            </div>

            {/* Quick Actions Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <button
                onClick={() => setShowBusPassModal(true)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1px solid rgba(245, 158, 11, 0.5)',
                  background: 'rgba(245, 158, 11, 0.15)',
                  color: '#F59E0B',
                  fontWeight: 800,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <QrCode size={16} /> Digital Bus Pass
              </button>
              <button
                onClick={() => setShowStopChangeModal(true)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  color: '#E2E8F0',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <MapPin size={16} /> Stop Change
              </button>
              <button
                onClick={() => setShowAbsenceModal(true)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  background: 'linear-gradient(135deg, #F59E0B 0%, #D4A017 100%)',
                  color: '#1E2229',
                  fontWeight: 800,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(245, 158, 11, 0.35)',
                  transition: 'all 0.2s ease'
                }}
              >
                <Calendar size={16} /> Mark Leave
              </button>
              <button
                onClick={handleFetchHistory}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1px solid rgba(245, 158, 11, 0.4)',
                  backgroundColor: 'rgba(255, 255, 255, 0.07)',
                  color: '#F59E0B',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  backdropFilter: 'blur(6px)',
                  transition: 'all 0.2s ease'
                }}
              >
                <History size={16} /> History Log
              </button>
              <button
                onClick={() => navigate('/parent/complaints')}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  backgroundColor: 'rgba(239, 68, 68, 0.15)',
                  color: '#FCA5A5',
                  fontWeight: 700,
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <MessageSquare size={16} /> Complaints
              </button>
            </div>
          </div>

          {/* Subtle Divider */}
          <div style={{ width: '100%', height: '1px', backgroundColor: 'rgba(255, 255, 255, 0.08)' }} />

          {/* Bottom Row: Assigned Bus & Assigned Route Details */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '14px 20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bus size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255, 255, 255, 0.55)', marginBottom: '2px' }}>Assigned School Bus</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'white' }}>
                  {currentChild.vehicle_name || 'Not Assigned'}
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.08)', padding: '14px 20px', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Navigation size={20} />
              </div>
              <div>
                <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255, 255, 255, 0.55)', marginBottom: '2px' }}>Assigned Route</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'white' }}>
                  {currentChild.route_name || 'Standard Route'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Substitute / Backup Bus Notice Banner */}
        {currentChild?.is_substitute_active && (
          <div style={{ backgroundColor: '#FEF2F2', border: '2px solid #EF4444', padding: '16px 22px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', boxShadow: '0 8px 24px rgba(239, 68, 68, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: '#EF4444', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)' }}>
                <Bus size={22} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ backgroundColor: '#991B1B', color: 'white', fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    SUBSTITUTE BUS DEPLOYED
                  </span>
                  <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#991B1B' }}>
                    Notice: Temporary Backup Vehicle ({currentChild.substitute_vehicle_name || 'Backup Bus B-14'} • {currentChild.substitute_vehicle_plate || 'TS 09 AB 8842'}) Active
                  </h4>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#B91C1C', fontWeight: 600 }}>
                  {currentChild.substitute_reason || 'Regular bus is undergoing scheduled maintenance today. Route and stops remain unchanged.'}
                </p>
              </div>
            </div>

            <div style={{ fontSize: '12px', fontWeight: 800, color: '#991B1B', backgroundColor: 'rgba(239, 68, 68, 0.1)', padding: '6px 12px', borderRadius: '10px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              Route & Timings Intact
            </div>
          </div>
        )}

        {/* Live Proximity Alert Banner ("Bus Approaching Stop") */}
        {(currentChild?.is_approaching_stop || (currentChild?.distance_to_stop_km !== null && currentChild?.distance_to_stop_km <= 2.0)) && (
          <div style={{ backgroundColor: '#FFFBEB', border: '2px solid #F59E0B', padding: '16px 22px', borderRadius: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', boxShadow: '0 8px 24px rgba(245, 158, 11, 0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '14px', backgroundColor: '#F59E0B', color: '#1E2229', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)' }}>
                <Bell size={22} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ backgroundColor: '#B45309', color: 'white', fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    PROXIMITY WARNING
                  </span>
                  <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#92400E' }}>
                    School Bus Approaching Stop (~{currentChild.distance_to_stop_km || 1.2} km away)
                  </h4>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#B45309', fontWeight: 600 }}>
                  Assigned Pickup Stop: <b>{currentChild.pickup_stop_name || 'Assigned Stop'}</b>. Estimated arrival in <b>~5 minutes</b>!
                </p>
              </div>
            </div>

            <button onClick={() => alert(`Connecting call to driver ${currentChild.driver_name || 'Driver'} at ${currentChild.driver_phone || ''}`)} style={{ padding: '8px 16px', borderRadius: '10px', backgroundColor: '#92400E', color: 'white', border: 'none', fontWeight: 700, fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <Phone size={14} /> Call Driver Now
            </button>
          </div>
        )}

        {/* Main Grid Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', alignItems: 'start' }}>
          
          {/* Left Column: Live GPS Tracking Map */}
          <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(212, 160, 23, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Radio size={22} className="animate-pulse" />
                </div>
                <div>
                  <h3 style={{ fontSize: '17px', fontWeight: 700, margin: 0, color: '#0f172a' }}>Live Bus Tracking</h3>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Real-time GPS updates for {currentChild.name}'s bus</div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, backgroundColor: liveLocation?.isOnline ? '#ecfdf5' : '#f8fafc', color: liveLocation?.isOnline ? '#059669' : '#64748b', border: liveLocation?.isOnline ? '1px solid #a7f3d0' : '1px solid #e2e8f0' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: liveLocation?.isOnline ? '#10b981' : '#94a3b8' }} />
                  {liveLocation?.isOnline ? 'Live Tracking Active' : 'Bus Standby'}
                </span>
                <button onClick={fetchData} style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: '8px', background: 'white', cursor: 'pointer', color: '#64748b' }}>
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>

            {/* Map Canvas */}
            <div style={{ width: '100%', height: '420px', borderRadius: '16px', overflow: 'hidden', border: '1px solid #e2e8f0', position: 'relative' }}>
              <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
            </div>

            {/* Live Stats Bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '14px', border: '1px solid #f1f5f9' }}>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>CURRENT SPEED</div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#0f172a' }}>{liveLocation?.speed || 0} km/h</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>PICKUP STOP</div>
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#D4A017' }}>{currentChild.pickup_stop_name || 'Assigned Stop'}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>LAST UPDATE</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#64748b' }}>{lastUpdated.toLocaleTimeString()}</div>
              </div>
            </div>

            {/* Today's Commute Journey Timeline Card */}
            {(() => {
              const ts = currentChild?.trip_status || 'not_scanned';
              const isBmDone = ['boarded_morning', 'at_school', 'boarded_evening', 'reached_home'].includes(ts);
              const isSchoolDone = ['at_school', 'boarded_evening', 'reached_home'].includes(ts);
              const isBeDone = ['boarded_evening', 'reached_home'].includes(ts);
              const isHomeDone = ts === 'reached_home';

              const steps = [
                { id: 1, title: 'Morning Pickup', time: currentChild.pickup_time || '07:30 AM', desc: currentChild.pickup_stop_name || 'Home Stop', done: isBmDone, active: ts === 'boarded_morning', icon: '🚏' },
                { id: 2, title: 'Arrived at School', time: '08:15 AM', desc: currentChild.school_name || 'School Gate', done: isSchoolDone, active: ts === 'at_school', icon: '🏫' },
                { id: 3, title: 'Evening Boarding', time: currentChild.drop_time || '04:00 PM', desc: currentChild.school_name || 'School Gate', done: isBeDone, active: ts === 'boarded_evening', icon: '🚌' },
                { id: 4, title: 'Reached Home', time: '04:45 PM', desc: currentChild.drop_stop_name || currentChild.pickup_stop_name || 'Home Stop', done: isHomeDone, active: ts === 'reached_home', icon: '🏠' }
              ];

              return (
                <div style={{ backgroundColor: '#FAF9F6', padding: '20px', borderRadius: '16px', border: '1px solid #E2E8F0', marginTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ fontWeight: 800, fontSize: '14px', color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={16} color="#D4A017" /> Today's Commute Journey
                    </div>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748B' }}>
                      {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', position: 'relative' }}>
                    {/* Connecting Route Progress Line */}
                    <div style={{
                      position: 'absolute', top: '21px', left: '12.5%', right: '12.5%', height: '3px',
                      backgroundColor: '#E2E8F0', zIndex: 0
                    }}>
                      <div style={{
                        height: '100%',
                        width: isHomeDone ? '100%' : isBeDone ? '66%' : isSchoolDone ? '33%' : isBmDone ? '16%' : '0%',
                        backgroundColor: '#10B981', transition: 'width 0.5s ease'
                      }} />
                    </div>

                    {steps.map((s, idx) => (
                      <div key={s.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '6px', position: 'relative', zIndex: 1 }}>
                        <div style={{
                          width: '42px', height: '42px', borderRadius: '50%',
                          backgroundColor: s.done ? '#10B981' : s.active ? '#F59E0B' : 'white',
                          border: s.done ? 'none' : s.active ? 'none' : '2px solid #CBD5E1',
                          color: s.done || s.active ? 'white' : '#64748B',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '18px', fontWeight: 900,
                          boxShadow: s.active ? '0 0 0 5px rgba(245, 158, 11, 0.25)' : s.done ? '0 4px 10px rgba(16, 185, 129, 0.25)' : 'none',
                          transition: 'all 0.3s ease'
                        }}>
                          {s.done ? '✓' : s.icon}
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 800, color: s.done ? '#15803D' : s.active ? '#B45309' : '#475569' }}>{s.title}</div>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#D4A017' }}>{s.time}</div>
                        <div style={{ fontSize: '10px', color: '#94A3B8' }}>{s.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* This Month's Attendance Card */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(212,160,23,0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BarChart2 size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '15px', color: '#0f172a' }}>This Month's Attendance</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>{new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <div style={{ textAlign: 'center', padding: '12px 8px', backgroundColor: '#f0fdf4', borderRadius: '12px', border: '1px solid #dcfce7' }}>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#16a34a' }}>{currentChild.monthly_present_count ?? '—'}</div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#15803d', marginTop: '2px' }}>PRESENT</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px 8px', backgroundColor: '#fef2f2', borderRadius: '12px', border: '1px solid #fecaca' }}>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#dc2626' }}>{currentChild.monthly_absent_count ?? '—'}</div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#b91c1c', marginTop: '2px' }}>ABSENT</div>
                </div>
                <div style={{ textAlign: 'center', padding: '12px 8px', backgroundColor: '#fffbeb', borderRadius: '12px', border: '1px solid #fde68a' }}>
                  <div style={{ fontSize: '20px', fontWeight: 900, color: '#d97706' }}>
                    {(currentChild.monthly_present_count ?? 0) + (currentChild.monthly_absent_count ?? 0) > 0
                      ? `${Math.round(((currentChild.monthly_present_count ?? 0) / ((currentChild.monthly_present_count ?? 0) + (currentChild.monthly_absent_count ?? 0))) * 100)}%`
                      : '—'}
                  </div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#b45309', marginTop: '2px' }}>RATE</div>
                </div>
              </div>

              {/* Absent Dates List */}
              {currentChild.monthly_absent_dates && currentChild.monthly_absent_dates.length > 0 && (
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Absent Dates</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {currentChild.monthly_absent_dates.map((d, i) => (
                      <span key={i} style={{ padding: '3px 10px', borderRadius: '10px', fontSize: '11px', fontWeight: 700, backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                        {new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(currentChild.monthly_absent_count ?? 0) === 0 && (currentChild.monthly_present_count ?? 0) === 0 && (
                <div style={{ fontSize: '12px', color: '#94a3b8', fontStyle: 'italic', textAlign: 'center', padding: '10px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>
                  No attendance records yet for this month
                </div>
              )}
            </div>

            {/* Pending Stop Change Requests Card */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: 'rgba(212,160,23,0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '15px', color: '#0f172a' }}>Stop Change Requests</div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>Recent temporary stop changes</div>
                </div>
              </div>

              {(!currentChild.stop_change_requests || currentChild.stop_change_requests.length === 0) ? (
                <div style={{ padding: '16px', backgroundColor: '#f8fafc', borderRadius: '12px', textAlign: 'center', fontSize: '12px', color: '#94a3b8', fontStyle: 'italic' }}>
                  No stop change requests submitted yet
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {currentChild.stop_change_requests.map(req => {
                    const sc = req.status === 'Approved' ? { color: '#10b981', bg: '#f0fdf4', label: '✅ Approved' }
                      : req.status === 'Rejected' ? { color: '#ef4444', bg: '#fef2f2', label: '❌ Rejected' }
                      : { color: '#f59e0b', bg: '#fffbeb', label: '⏳ Pending' };
                    return (
                      <div key={req.id} style={{ padding: '12px 16px', backgroundColor: sc.bg, borderRadius: '12px', borderLeft: `4px solid ${sc.color}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>{req.requested_stop_name || 'Alternate Stop'}</div>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: sc.color }}>{sc.label}</span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                          {new Date(req.start_date).toLocaleDateString()} → {new Date(req.end_date).toLocaleDateString()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* Right Column: Driver Contacts, Stop Timings & Emergency */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Driver & Attendant Contact Card */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={18} color="#D4A017" /> Bus Staff Contacts
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Driver */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>BUS DRIVER</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>{currentChild.driver_name || 'Driver Assigned'}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{currentChild.driver_phone || 'N/A'}</div>
                  </div>
                  {currentChild.driver_phone && (
                    <a href={`tel:${currentChild.driver_phone}`} style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#ecfdf5', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 6px rgba(5,150,105,0.15)' }}>
                      <Phone size={18} />
                    </a>
                  )}
                </div>

                {/* Attendant */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
                  <div>
                    <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>BUS ATTENDANT</div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>{currentChild.attendant_name || 'Attendant Assigned'}</div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{currentChild.attendant_phone || 'N/A'}</div>
                  </div>
                  {currentChild.attendant_phone && (
                    <a href={`tel:${currentChild.attendant_phone}`} style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: 'rgba(212, 160, 23, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 6px rgba(212,160,23,0.15)' }}>
                      <Phone size={18} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Scheduled Stop Timings */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="#D4A017" /> Stop Schedule
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ padding: '14px', backgroundColor: '#fef8ec', borderRadius: '12px', borderLeft: '4px solid #D4A017' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#b48309', textTransform: 'uppercase' }}>Morning Pickup</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#1e293b', marginTop: '2px' }}>{currentChild.pickup_stop_name || 'Home Stop'}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Scheduled: {currentChild.pickup_time || '07:30 AM'}</div>
                </div>

                <div style={{ padding: '14px', backgroundColor: '#fef3c7', borderRadius: '12px', borderLeft: '4px solid #f59e0b' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#b45309', textTransform: 'uppercase' }}>Evening Drop-off</div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#1e293b', marginTop: '2px' }}>{currentChild.drop_stop_name || currentChild.pickup_stop_name || 'Home Stop'}</div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>Scheduled: {currentChild.drop_time || '04:15 PM'}</div>
                </div>
              </div>
            </div>

            {/* Emergency Support Card */}
            {/* Transport Fee Status Card */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '10px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CreditCard size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0f172a' }}>Transport Fee Status</h3>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>Academic Year 2026-27</div>
                  </div>
                </div>
              </div>

              {currentChild?.transport_fees && currentChild.transport_fees.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {currentChild.transport_fees.map(fee => (
                    <div key={fee.id} style={{ padding: '12px 16px', backgroundColor: fee.status === 'Paid' ? '#F0FDF4' : '#FFFBEB', borderRadius: '12px', border: `1px solid ${fee.status === 'Paid' ? '#DCFCE7' : '#FEF3C7'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '13px', color: '#1E293B' }}>{fee.term}</div>
                        <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>
                          {fee.status === 'Paid' ? `Paid on ${new Date(fee.paid_at).toLocaleDateString()} • Receipt: ${fee.receipt_no}` : `Due Date: ${new Date(fee.due_date).toLocaleDateString()}`}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 800, fontSize: '14px', color: '#0F172A' }}>₹{Number(fee.amount).toLocaleString('en-IN')}</div>
                        <span style={{ 
                          fontSize: '10px', fontWeight: 900, padding: '2px 8px', borderRadius: '10px',
                          backgroundColor: fee.status === 'Paid' ? '#166534' : '#B45309', color: 'white', textTransform: 'uppercase'
                        }}>
                          {fee.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '12px 16px', backgroundColor: '#F8FAFC', borderRadius: '12px', fontSize: '13px', color: '#64748B' }}>
                  Transport fee details updated by school finance office.
                </div>
              )}
            </div>

            {/* Emergency Helpline Card */}
            <div style={{ backgroundColor: '#fff1f2', borderRadius: '20px', padding: '20px', border: '1px solid #fecdd3', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#ffe4e6', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#9f1239' }}>Need Immediate Help?</div>
                <div style={{ fontSize: '12px', color: '#be123c' }}>School Transport Emergency Helpline</div>
              </div>
              <a href="tel:+919876543210" style={{ padding: '10px 18px', borderRadius: '12px', backgroundColor: '#e11d48', color: 'white', fontWeight: 800, fontSize: '13px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Phone size={15} /> +91 98765 43210
              </a>
            </div>

          </div>

        </div>

        {/* Upcoming Holidays from Announcements */}
        {announcements.filter(a => a.category === 'Holiday').length > 0 && (
          <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px 28px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', borderLeft: '6px solid #F59E0B' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(245,158,11,0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Calendar size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 800, margin: 0, color: '#0f172a' }}>🌴 Upcoming Holidays & Events</h3>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>From school principal notices</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {announcements.filter(a => a.category === 'Holiday' || a.category === 'Event').slice(0, 3).map(item => (
                <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 16px', backgroundColor: '#fffbeb', borderRadius: '12px', border: '1px solid #fde68a' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                    {item.category === 'Holiday' ? '🌴' : '🎉'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '14px', color: '#1e293b' }}>{item.title}</div>
                    <div style={{ fontSize: '12px', color: '#92400e', marginTop: '2px' }}>{item.message.slice(0, 80)}{item.message.length > 80 ? '...' : ''}</div>
                  </div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#B45309', whiteSpace: 'nowrap' }}>
                    {new Date(item.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mark Absence Modal */}
        {showAbsenceModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 20px', overflowY: 'auto' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px', maxWidth: '480px', width: '100%', maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', margin: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(212, 160, 23, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Calendar size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#0f172a' }}>Mark Child Absence</h3>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>For {currentChild.name}</div>
                  </div>
                </div>
                <button onClick={() => setShowAbsenceModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  <X size={20} />
                </button>
              </div>

              {absenceSuccessMsg ? (
                <div style={{ backgroundColor: '#f0fdf4', color: '#166534', padding: '16px', borderRadius: '12px', fontWeight: 700, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <CheckCircle2 size={20} /> {absenceSuccessMsg}
                </div>
              ) : (
                <form onSubmit={handleMarkAbsence} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Absence Date</label>
                    <input
                      type="date"
                      value={absenceDate}
                      onChange={(e) => setAbsenceDate(e.target.value)}
                      required
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Trip Type</label>
                    <select
                      value={absenceTripType}
                      onChange={(e) => setAbsenceTripType(e.target.value)}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    >
                      <option value="all">Full Day (Morning & Evening)</option>
                      <option value="morning">Morning Trip Only</option>
                      <option value="evening">Evening Trip Only</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>Reason (Optional)</label>
                    <textarea
                      value={absenceReason}
                      onChange={(e) => setAbsenceReason(e.target.value)}
                      placeholder="e.g., Sick leave, family event..."
                      rows={3}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                    <button
                      type="button"
                      onClick={() => setShowAbsenceModal(false)}
                      style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={absenceSubmitting}
                      style={{ flex: 1, padding: '12px', borderRadius: '12px', border: 'none', backgroundColor: '#E5A93C', color: '#1E2229', fontWeight: 800, cursor: 'pointer' }}
                    >
                      {absenceSubmitting ? 'Submitting...' : 'Submit Leave'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* History Modal */}
        {showHistoryModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 20px', overflowY: 'auto' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px', maxWidth: '640px', width: '100%', maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', margin: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(212, 160, 23, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <History size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#0f172a' }}>30-Day Commute History</h3>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>RFID Scans & Absences for {currentChild.name}</div>
                  </div>
                </div>
                <button onClick={() => setShowHistoryModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  <X size={20} />
                </button>
              </div>

              {historyLoading ? (
                <div style={{ textAlign: 'center', padding: '40px' }}><RefreshCw className="animate-spin" size={32} color="#D4A017" /></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#334155', marginBottom: '10px' }}>Recent Boarding Events</h4>
                    {historyData.boarding_logs.length === 0 ? (
                      <div style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>No recent RFID swipe logs found.</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {historyData.boarding_logs.map(log => (
                          <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '12px', borderLeft: '4px solid #D4A017' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>{log.event_type || 'RFID Boarding Scan'}</div>
                              <div style={{ fontSize: '12px', color: '#64748b' }}>Stop: {log.stop_name || 'Assigned Stop'} • Bus: {log.vehicle_name || 'School Bus'}</div>
                            </div>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#D4A017' }}>{new Date(log.swipe_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#334155', marginBottom: '10px' }}>Marked Absences</h4>
                    {historyData.absences.length === 0 ? (
                      <div style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>No marked absence records found.</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {historyData.absences.map(abs => (
                          <div key={abs.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#fef2f2', borderRadius: '12px', borderLeft: '4px solid #ef4444' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '13px', color: '#991b1b' }}>Leave Date: {new Date(abs.absence_date).toLocaleDateString()}</div>
                              <div style={{ fontSize: '12px', color: '#b91c1c' }}>Trip: {abs.trip_type} • Reason: {abs.reason}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Digital Bus Pass Modal */}
        {showBusPassModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.85)', backdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 20px', overflowY: 'auto' }}>
            <div style={{ backgroundColor: '#1E2229', borderRadius: '24px', padding: '28px 32px', maxWidth: '440px', width: '100%', maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.5)', border: '2px solid rgba(245, 158, 11, 0.4)', color: 'white', position: 'relative', margin: 'auto' }}>
              <button onClick={() => setShowBusPassModal(false)} style={{ position: 'absolute', right: '20px', top: '20px', background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
                <X size={22} />
              </button>

              {/* Pass Header */}
              <div style={{ textAlign: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px' }}>
                <div style={{ fontSize: '11px', fontWeight: 900, color: '#F59E0B', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {currentChild.school_name || 'GOSCHOOL ACADEMY'}
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: 900, color: 'white', margin: '4px 0 0' }}>
                  OFFICIAL DIGITAL BUS PASS
                </h3>
              </div>

              {/* Student Details & QR Code */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', backgroundColor: 'rgba(255,255,255,0.04)', padding: '20px', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.2)', border: '3px solid #F59E0B', color: '#F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 900 }}>
                  {(currentChild.name || 'S').charAt(0).toUpperCase()}
                </div>

                <div style={{ textAlign: 'center' }}>
                  <h4 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: 'white' }}>{currentChild.name}</h4>
                  <div style={{ fontSize: '13px', color: '#F59E0B', fontWeight: 700, marginTop: '2px' }}>
                    Class {currentChild.class}-{currentChild.section} • Roll #{currentChild.admission_number}
                  </div>
                </div>

                {/* Simulated QR Code Component */}
                <div style={{ backgroundColor: 'white', padding: '12px', borderRadius: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=GOSCHOOL-STUDENT-${currentChild.id}`} 
                    alt="Student QR Code"
                    style={{ width: '130px', height: '130px', borderRadius: '6px' }}
                  />
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#1E293B', letterSpacing: '0.05em' }}>
                    RFID: {currentChild.rfid_card || 'RF-984210'}
                  </span>
                </div>
              </div>

              {/* Pass Route Info Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '16px' }}>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '10px', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>Assigned Bus</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'white', marginTop: '2px' }}>{currentChild.vehicle_name || 'Bus B-08'}</div>
                </div>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.04)', padding: '10px 14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '10px', color: '#94A3B8', textTransform: 'uppercase', fontWeight: 700 }}>Pickup Stop</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: '#F59E0B', marginTop: '2px' }}>{currentChild.pickup_stop_name || 'Assigned Stop'}</div>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: '11px', color: '#94A3B8' }}>
                Emergency Transport Helpline: <b>+91 98765 43210</b>
              </div>

              {/* Print Button */}
              <button
                onClick={() => window.print()}
                style={{ width: '100%', marginTop: '14px', padding: '12px', borderRadius: '14px', border: '1px solid rgba(245,158,11,0.4)', backgroundColor: 'rgba(245,158,11,0.1)', color: '#F59E0B', fontWeight: 800, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              >
                <Printer size={16} /> Print / Save as PDF
              </button>
            </div>
          </div>
        )}

        {/* Stop Change Request Modal */}
        {showStopChangeModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.75)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 20px', overflowY: 'auto' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px 32px', maxWidth: '520px', width: '100%', maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', margin: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(212, 160, 23, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={22} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                      Request Temporary Stop Change
                    </h3>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>
                      Request a temporary pickup/drop stop switch for {currentChild.name}
                    </div>
                  </div>
                </div>
                <button onClick={() => setShowStopChangeModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                  <X size={22} />
                </button>
              </div>

              {stopSuccessMsg ? (
                <div style={{ backgroundColor: '#ECFDF5', color: '#047857', padding: '16px', borderRadius: '14px', fontWeight: 700, textCenter: 'center', border: '1px solid #A7F3D0' }}>
                  ✓ {stopSuccessMsg}
                </div>
              ) : (
                <form onSubmit={handleStopChangeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Requested Alternate Stop Name *</label>
                    <input
                      type="text"
                      placeholder="e.g. Grandparents House Stop / Kukatpally Phase 3"
                      value={requestedStopName}
                      onChange={e => setRequestedStopName(e.target.value)}
                      required
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Start Date *</label>
                      <input
                        type="date"
                        value={stopStartDate}
                        onChange={e => setStopStartDate(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>End Date *</label>
                      <input
                        type="date"
                        value={stopEndDate}
                        onChange={e => setStopEndDate(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>Reason for Change *</label>
                    <textarea
                      rows={3}
                      placeholder="e.g., Staying at relative's residence for 1 week..."
                      value={stopReason}
                      onChange={e => setStopReason(e.target.value)}
                      required
                      style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '14px', fontFamily: 'inherit' }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                    <button type="button" onClick={() => setShowStopChangeModal(false)} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontWeight: 700 }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={stopSubmitting} style={{ padding: '10px 24px', borderRadius: '10px', border: 'none', backgroundColor: '#E5A93C', color: '#1E2229', fontWeight: 800 }}>
                      {stopSubmitting ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ParentDashboardPage;
