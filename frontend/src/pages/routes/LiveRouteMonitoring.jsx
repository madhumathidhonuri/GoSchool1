import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, MapPin, Activity, Navigation, Phone, CheckCircle, RefreshCw, AlertTriangle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import axiosInstance from '../../api/axios';
import L from 'leaflet';

// Fix for default marker icon in react-leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const busIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/3448/3448339.png', // Placeholder bus icon
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

const stopIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png', // Placeholder location pin
  iconSize: [24, 24],
  iconAnchor: [12, 24],
  popupAnchor: [0, -24]
});

const LiveRouteMonitoring = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [routeData, setRouteData] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);

  // Mock live data for the dashboard demo
  const liveStats = {
    currentSpeed: 42, // km/h
    etaToSchool: '18 mins',
    distanceCovered: 12.5,
    remainingDistance: 4.2,
    stopsCovered: 4,
    totalStops: 7,
    progressPercent: 58,
    busLat: 17.3850,
    busLng: 78.4867
  };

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

  return (
    <div className="animate-slide-up" style={{ maxWidth: '1200px', margin: '0 auto' }}>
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
            School: <strong>{routeData.school_name || 'System Org'}</strong> &bull; Bus: <strong>{routeData.assigned_vehicle_name || 'Unassigned'}</strong> &bull; Driver: <strong>{routeData.assigned_driver_name || 'Unassigned'}</strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost" style={{ color: 'var(--primary)' }}><RefreshCw size={18} /> Refresh</button>
          <button className="btn-primary"><Phone size={18} /> Contact Driver</button>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#e3f2fd', borderRadius: '12px', color: '#1976d2' }}><MapPin size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Stops Covered</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{liveStats.stopsCovered} <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>/ {liveStats.totalStops}</span></div>
          </div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#e8f5e9', borderRadius: '12px', color: '#388e3c' }}><Activity size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Distance</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{liveStats.distanceCovered} <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>km</span></div>
          </div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#fff3e0', borderRadius: '12px', color: '#f57c00' }}><Navigation size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>Current Speed</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{liveStats.currentSpeed} <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>km/h</span></div>
          </div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', background: '#fce4ec', borderRadius: '12px', color: '#c2185b' }}><Clock size={24} /></div>
          <div>
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>ETA to School</div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)' }}>{liveStats.etaToSchool}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px', marginBottom: '40px' }}>
        
        {/* Main Map Area */}
        <div className="premium-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>Live GPS Tracker</h2>
            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', fontWeight: 500 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '2px' }}></div> Completed</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><div style={{ width: '12px', height: '12px', background: '#e0e0e0', borderRadius: '2px' }}></div> Remaining</span>
            </div>
          </div>
          <div style={{ height: '500px', width: '100%', background: '#e0e0e0', position: 'relative' }}>
            <MapContainer center={[liveStats.busLat, liveStats.busLng]} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              
              {/* Plot Stops */}
              {stops.map(stop => (
                <Marker key={stop.id} position={[stop.latitude || 17.3850, stop.longitude || 78.4867]} icon={stopIcon}>
                  <Popup>{stop.name}</Popup>
                </Marker>
              ))}

              {/* Plot Live Bus */}
              <Marker position={[liveStats.busLat, liveStats.busLng]} icon={busIcon}>
                <Popup>
                  <strong>{routeData.assigned_vehicle_name}</strong><br/>
                  Speed: {liveStats.currentSpeed} km/h
                </Popup>
              </Marker>
            </MapContainer>
          </div>
          
          <div style={{ padding: '16px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span>Route Progress</span>
              <span>{liveStats.progressPercent}%</span>
            </div>
            <div style={{ height: '8px', background: 'var(--bg-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${liveStats.progressPercent}%`, background: 'var(--primary)', transition: 'width 1s ease' }}></div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Journey Timeline */}
          <div className="premium-card" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, marginBottom: '20px' }}>Journey Timeline</h2>
            
            <div style={{ position: 'relative', paddingLeft: '16px' }}>
              {/* Vertical line */}
              <div style={{ position: 'absolute', left: '22px', top: '10px', bottom: '10px', width: '2px', background: 'var(--border-color)' }}></div>
              <div style={{ position: 'absolute', left: '22px', top: '10px', height: `${liveStats.progressPercent}%`, width: '2px', background: 'var(--primary)', zIndex: 1 }}></div>
              
              {stops.length === 0 && <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>No stops defined for this route.</div>}
              
              {stops.map((stop, index) => {
                const isCompleted = index < liveStats.stopsCovered;
                const isCurrent = index === liveStats.stopsCovered;
                return (
                  <div key={stop.id || index} style={{ display: 'flex', gap: '16px', marginBottom: '24px', position: 'relative', zIndex: 2 }}>
                    <div style={{ 
                      width: '16px', height: '16px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
                      background: isCompleted ? 'var(--primary)' : (isCurrent ? 'white' : 'white'),
                      border: `2px solid ${isCompleted || isCurrent ? 'var(--primary)' : 'var(--border-color)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {isCompleted && <div style={{ width: '6px', height: '6px', background: 'white', borderRadius: '50%' }}></div>}
                      {isCurrent && <div style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%', animation: 'pulse 1.5s infinite' }}></div>}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 600, color: isCompleted || isCurrent ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                        {stop.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {stop.arrival_time || 'ETA pending'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Alerts */}
          <div className="premium-card" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', margin: 0, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="var(--error)" /> Recent Alerts
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '12px', background: '#fff8e1', borderLeft: '4px solid #ffc107', borderRadius: '4px' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#ff8f00' }}>Traffic Delay Detected</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>2 mins ago near Stop 3</div>
              </div>
              <div style={{ padding: '12px', background: '#e8f5e9', borderLeft: '4px solid #4caf50', borderRadius: '4px' }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#388e3c' }}>Route Started Successfully</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>45 mins ago from Depot</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LiveRouteMonitoring;
