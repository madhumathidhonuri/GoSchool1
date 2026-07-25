import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Activity, Navigation, Phone, CheckCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { SocketContext } from '../../context/SocketContext';

// Simple distance helper
const getDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const LiveRouteMonitoring = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket, joinVehicleRoom, leaveVehicleRoom } = useContext(SocketContext) || {};
  
  const [routeData, setRouteData] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveVehicleState, setLiveVehicleState] = useState(null);

  useEffect(() => {
    const fetchRouteDetails = async () => {
      try {
        const [routeRes, stopsRes] = await Promise.all([
          axiosInstance.get('/api/routes-stops/routes'),
          axiosInstance.get(`/api/routes-stops/stops?route_id=${id}`)
        ]);

        if (routeRes.data.success) {
          const matchedRoute = routeRes.data.data.find(r => r.id.toString() === id.toString());
          setRouteData(matchedRoute);
        }
        
        if (stopsRes.data.success) {
          setStops(stopsRes.data.data);
        }
      } catch (err) {
        console.error("Error fetching live route data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRouteDetails();
  }, [id]);

  useEffect(() => {
    if (routeData && routeData.allocations && routeData.allocations.length > 0 && socket) {
      // Find assigned vehicle
      const vehicleId = routeData.allocations[0].vehicle_id;
      if (vehicleId) {
        joinVehicleRoom(vehicleId);
        
        const handleVehicleUpdate = (update) => {
          if (update.vehicleId === vehicleId) {
            setLiveVehicleState(update);
          }
        };

        socket.on('fleet:update', handleVehicleUpdate);

        // Fetch initial state
        axiosInstance.get(`/api/vehicles/${vehicleId}`)
          .then(res => {
            if (res.data.success && res.data.data.latest_state) {
              setLiveVehicleState(res.data.data.latest_state);
            }
          }).catch(err => console.log('Could not fetch initial state', err));

        return () => {
          leaveVehicleRoom(vehicleId);
          socket.off('fleet:update', handleVehicleUpdate);
        };
      }
    }
  }, [routeData, socket]);

  if (loading) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <RefreshCw className="spin" size={24} style={{ margin: '0 auto 12px' }}/>
        Connecting to live tracking satellite...
      </div>
    );
  }

  if (!routeData) {
    return <div style={{ padding: '40px', textAlign: 'center', color: 'var(--error)' }}>Route not found.</div>;
  }

  const displayStops = stops.length > 0 ? stops : [
    { id: '1', name: 'Depot (Start)', arrival_time: '07:00 AM' },
    { id: '2', name: 'Stop 1', arrival_time: '07:15 AM' },
    { id: '3', name: 'Stop 2', arrival_time: '07:30 AM' },
    { id: '4', name: 'School (End)', arrival_time: '08:00 AM' }
  ];

  // Calculate Dynamic Stats
  let stopsCovered = 0;
  let distanceCovered = 0;
  let currentSpeed = 0;
  
  if (liveVehicleState && displayStops.length > 0) {
    currentSpeed = liveVehicleState.speed || 0;
    
    // Simple stops calculation (if bus is north of stop, it's covered)
    // Note: this is a simple demo hack assuming route goes south->north.
    stopsCovered = displayStops.filter(s => parseFloat(s.latitude) <= (liveVehicleState.lat + 0.002)).length;
    
    // Distance from start
    const startStop = displayStops[0];
    if (startStop.latitude) {
      distanceCovered = getDistance(
        parseFloat(startStop.latitude), parseFloat(startStop.longitude),
        liveVehicleState.lat, liveVehicleState.lng
      ).toFixed(1);
    }
  }

  const progressPercent = Math.min(100, Math.max(0, Math.round((stopsCovered / displayStops.length) * 100)));
  const assignedBus = routeData.allocations?.[0]?.vehicle_name || 'Unassigned';
  const assignedDriver = routeData.allocations?.[0]?.driver_name || 'Unassigned';

  return (
    <div className="animate-slide-up" style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '40px' }}>
      <button className="btn-ghost" onClick={() => navigate('/routes')} style={{ padding: 0, marginBottom: '20px', color: 'var(--text-secondary)' }}>
        <ArrowLeft size={20} style={{ marginRight: '8px' }}/> Back to Routes Configuration
      </button>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
              Live Monitoring: {routeData.name}
            </h1>
            <span className="badge badge-online" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'white', animation: 'pulse 1.5s infinite' }}></span>
              LIVE TRACKING
            </span>
          </div>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            School: <strong>{routeData.school_name || 'System Org'}</strong> &bull; Bus: <strong>{assignedBus}</strong> &bull; Driver: <strong>{assignedDriver}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost" style={{ color: 'var(--primary)' }} onClick={() => window.location.reload()}><RefreshCw size={18} /> Refresh</button>
          <button className="btn-primary"><Phone size={18} /> Contact Driver</button>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#e3f2fd', borderRadius: '12px', color: '#1976d2' }}><MapPin size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Stops Covered</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{stopsCovered} <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>/ {displayStops.length}</span></div>
          </div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#e8f5e9', borderRadius: '12px', color: '#388e3c' }}><Activity size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Distance</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{distanceCovered} <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>km</span></div>
          </div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#fff3e0', borderRadius: '12px', color: '#f57c00' }}><Navigation size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Current Speed</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{currentSpeed} <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>km/h</span></div>
          </div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#fce4ec', borderRadius: '12px', color: '#c2185b' }}><Clock size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>ETA to School</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>18 mins</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px', marginBottom: '20px' }}>
        
        {/* Horizontal Timeline Area */}
        <div className="premium-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Journey Progress</h2>
            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', fontWeight: 500 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '50%' }}></div> Completed</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '12px', height: '12px', border: '2px solid var(--primary)', borderRadius: '50%' }}></div> Next Stop</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><div style={{ width: '12px', height: '12px', border: '2px solid var(--border-color)', borderRadius: '50%' }}></div> Remaining</span>
            </div>
          </div>
          
          <div style={{ padding: '80px 40px', background: 'var(--bg-secondary)', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', maxWidth: '900px', margin: '0 auto', position: 'relative' }}>
              {displayStops.map((stop, index) => {
                // Ensure stopsCovered doesn't exceed bounds
                const activeStopIndex = stopsCovered >= displayStops.length ? displayStops.length - 1 : stopsCovered;
                const isCompleted = index < stopsCovered;
                const isCurrent = index === activeStopIndex;
                const isLast = index === displayStops.length - 1;
                
                return (
                  <React.Fragment key={stop.id || index}>
                    {/* Node Container */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', flexShrink: 0 }}>
                      <div style={{
                        width: '32px', height: '32px', borderRadius: '50%',
                        background: isCompleted ? 'var(--primary)' : 'white',
                        border: `3px solid ${isCompleted || isCurrent ? 'var(--primary)' : 'var(--border-color)'}`,
                        zIndex: 2,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: isCurrent ? '0 0 0 6px rgba(255, 179, 0, 0.2)' : 'none'
                      }}>
                        {isCompleted && <CheckCircle size={16} color="white" />}
                        {isCurrent && <div style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '50%', animation: 'pulse 1.5s infinite' }} />}
                      </div>
                      
                      {/* Text Label */}
                      <div style={{ textAlign: 'center', marginTop: '16px', position: 'absolute', top: '100%', width: '120px', left: '50%', transform: 'translateX(-50%)' }}>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: isCompleted || isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)', lineHeight: '1.2' }}>
                          {stop.name}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', fontWeight: 500 }}>
                          {stop.arrival_time || 'ETA pending'}
                        </div>
                        {isCurrent && (
                          <div style={{ marginTop: '8px', background: 'var(--primary)', color: 'white', fontSize: '10px', padding: '4px 8px', borderRadius: '12px', fontWeight: 700, display: 'inline-block' }}>
                            BUS IS HERE
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Connecting Line */}
                    {!isLast && (
                      <div style={{
                        flexGrow: 1,
                        height: '4px',
                        background: isCompleted ? 'var(--primary)' : 'var(--border-color)',
                        zIndex: 1,
                        margin: '0 -2px' // slight overlap to prevent gaps
                      }} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
          
          <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '12px' }}>
              <span>Overall Progress</span>
              <span style={{ color: 'var(--primary)' }}>{progressPercent}%</span>
            </div>
            <div style={{ height: '10px', background: 'var(--bg-secondary)', borderRadius: '5px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--primary)', transition: 'width 1s ease' }}></div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Live Alerts */}
          <div className="premium-card" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="var(--error)" /> Recent Alerts
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '16px', background: '#fff8e1', borderLeft: '4px solid #ffc107', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#ff8f00', marginBottom: '4px' }}>Traffic Delay Detected</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>2 mins ago near Stop 3</div>
              </div>
              <div style={{ padding: '16px', background: '#e8f5e9', borderLeft: '4px solid #4caf50', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#388e3c', marginBottom: '4px' }}>Route Started Successfully</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>45 mins ago from Depot</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LiveRouteMonitoring;
