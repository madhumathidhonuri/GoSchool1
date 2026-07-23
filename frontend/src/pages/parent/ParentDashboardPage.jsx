import React, { useState, useEffect, useRef } from 'react';
import { 
  User, Bus, MapPin, Phone, Clock, ShieldCheck, CheckCircle2, 
  AlertTriangle, Radio, Navigation, RefreshCw, Bell, Sparkles, Shield,
  Calendar, History, X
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
  const [children, setChildren] = useState([]);
  const [selectedChildIndex, setSelectedChildIndex] = useState(0);
  const [parentInfo, setParentInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liveLocation, setLiveLocation] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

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
  }, []);

  const currentChild = children[selectedChildIndex] || null;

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
            <b style="color: #4f46e5;">${currentChild?.vehicle_name || 'School Bus'}</b><br/>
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
        <RefreshCw className="animate-spin" size={36} color="#4f46e5" />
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
    <div className="animate-fade-in" style={{ padding: '24px', backgroundColor: '#F8F9FC', minHeight: '100vh', margin: '-24px' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', backgroundColor: 'white', padding: '20px 28px', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4f46e5' }}>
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
                    backgroundColor: selectedChildIndex === idx ? '#4f46e5' : 'transparent',
                    color: selectedChildIndex === idx ? 'white' : '#64748b',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {child.name} ({child.class}-{child.section})
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Selected Child Summary Banner */}
        <div style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #3730a3 100%)', borderRadius: '20px', padding: '24px 32px', color: 'white', boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.3)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', fontWeight: 800, backdropFilter: 'blur(4px)' }}>
              {currentChild.name.charAt(0)}
            </div>
            <div>
              <div style={{ fontSize: '20px', fontWeight: 800 }}>{currentChild.name}</div>
              <div style={{ fontSize: '13px', opacity: 0.85 }}>Class {currentChild.class}-{currentChild.section} • Roll #{currentChild.admission_number}</div>
            </div>
          </div>

          <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '12px 18px', borderRadius: '12px', backdropFilter: 'blur(4px)' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', tracking: '0.05em', opacity: 0.8, marginBottom: '2px' }}>Assigned School Bus</div>
            <div style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bus size={18} /> {currentChild.vehicle_name || 'Not Assigned'}
            </div>
          </div>

          <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '12px 18px', borderRadius: '12px', backdropFilter: 'blur(4px)' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', tracking: '0.05em', opacity: 0.8, marginBottom: '2px' }}>Assigned Route</div>
            <div style={{ fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Navigation size={18} /> {currentChild.route_name || 'Standard Route'}
            </div>
          </div>

          <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '12px 18px', borderRadius: '12px', backdropFilter: 'blur(4px)' }}>
            <div style={{ fontSize: '11px', textTransform: 'uppercase', tracking: '0.05em', opacity: 0.8, marginBottom: '2px' }}>Boarding Status</div>
            <div style={{ fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: '#86efac' }}>
              <CheckCircle2 size={18} /> Active Student
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowAbsenceModal(true)}
              style={{
                padding: '10px 16px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 700,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                backdropFilter: 'blur(4px)',
                transition: 'all 0.2s ease'
              }}
            >
              <Calendar size={16} /> Mark Leave
            </button>
            <button
              onClick={handleFetchHistory}
              style={{
                padding: '10px 16px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: 'white',
                fontWeight: 700,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                backdropFilter: 'blur(4px)',
                transition: 'all 0.2s ease'
              }}
            >
              <History size={16} /> History Log
            </button>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          
          {/* Left Column: Live GPS Tracking Map */}
          <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
                <div style={{ fontSize: '15px', fontWeight: 700, color: '#4f46e5' }}>{currentChild.pickup_stop_name || 'Assigned Stop'}</div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>LAST UPDATE</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#64748b' }}>{lastUpdated.toLocaleTimeString()}</div>
              </div>
            </div>
          </div>

          {/* Right Column: Driver Contacts, Stop Timings & Emergency */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Driver & Attendant Contact Card */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Phone size={18} color="#4f46e5" /> Bus Staff Contacts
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
                    <a href={`tel:${currentChild.attendant_phone}`} style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', boxShadow: '0 2px 6px rgba(79,70,229,0.15)' }}>
                      <Phone size={18} />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Scheduled Stop Timings */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 16px', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} color="#4f46e5" /> Stop Schedule
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ padding: '14px', backgroundColor: '#eff6ff', borderRadius: '12px', borderLeft: '4px solid #3b82f6' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase' }}>Morning Pickup</div>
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
            <div style={{ backgroundColor: '#fff1f2', borderRadius: '20px', padding: '20px', border: '1px solid #fecdd3', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#ffe4e6', color: '#e11d48', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Shield size={24} />
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#9f1239' }}>Need Immediate Help?</div>
                <div style={{ fontSize: '12px', color: '#be123c' }}>Contact school transport desk for emergency support.</div>
              </div>
            </div>

          </div>

        </div>

        {/* Mark Absence Modal */}
        {showAbsenceModal && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px', maxWidth: '480px', width: '100%', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
                      style={{ flex: 1, padding: '12px', borderRadius: '12px', border: 'none', backgroundColor: '#4f46e5', color: 'white', fontWeight: 700, cursor: 'pointer' }}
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
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(4px)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px', maxWidth: '640px', width: '100%', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 20px 50px rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
                <div style={{ textAlign: 'center', padding: '40px' }}><RefreshCw className="animate-spin" size={32} color="#4f46e5" /></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#334155', marginBottom: '10px' }}>Recent Boarding Events</h4>
                    {historyData.boarding_logs.length === 0 ? (
                      <div style={{ fontSize: '13px', color: '#94a3b8', fontStyle: 'italic', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '10px' }}>No recent RFID swipe logs found.</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {historyData.boarding_logs.map(log => (
                          <div key={log.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '12px', borderLeft: '4px solid #4f46e5' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>{log.event_type || 'RFID Boarding Scan'}</div>
                              <div style={{ fontSize: '12px', color: '#64748b' }}>Stop: {log.stop_name || 'Assigned Stop'} • Bus: {log.vehicle_name || 'School Bus'}</div>
                            </div>
                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4f46e5' }}>{new Date(log.swipe_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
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

      </div>
    </div>
  );
};

export default ParentDashboardPage;
