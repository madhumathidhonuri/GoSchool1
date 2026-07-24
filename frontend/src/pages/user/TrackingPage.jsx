import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, MapPin, Activity, Compass, User, Phone, Shield, Cpu, RefreshCw, X, ChevronRight, AlertTriangle, Bus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useVehicles } from '../../hooks/useVehicles';
import FleetMap from '../../components/map/FleetMap';
import { formatSpeed } from '../../utils/formatUtils';
import { getRelativeTime } from '../../utils/dateUtils';

const TrackingPage = ({ setAppVehicles }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { vehicles, loading, refetch } = useVehicles();
  const [selectedVehicles, setSelectedVehicles] = useState([]);
  const [statusFilter, setStatusFilter] = useState(null);
  const [hasSelectedInitial, setHasSelectedInitial] = useState(false);

  // Extend vehicle models with school bus specific mock data
  const schoolBuses = useMemo(() => {
    return vehicles.map((v, index) => ({
      ...v,
      name: v.name || `School Bus B-${index + 1}`,
      schoolName: index % 2 === 0 ? 'The Heritage School' : 'Delhi Public School',
      nextStop: index % 2 === 0 ? 'Sector 5 Crossing' : 'Chowringhee Mall',
      eta: '10 mins',
      studentCount: index % 2 === 0 ? 14 : 22,
      driverName: v.driver_name || (index % 2 === 0 ? 'Vijay Singh' : 'Ram Avtar'),
      driverPhone: v.driver_phone || '+91 98765 43210'
    }));
  }, [vehicles]);

  useEffect(() => {
    if (!hasSelectedInitial && location.state?.selectedVehicleId && schoolBuses?.length > 0) {
      const v = schoolBuses.find(v => String(v.id) === String(location.state.selectedVehicleId));
      if (v) {
        setSelectedVehicles([v]);
        setHasSelectedInitial(true);
      }
    }
  }, [location.state, schoolBuses, hasSelectedInitial]);

  useEffect(() => {
    if (schoolBuses && setAppVehicles) {
      setAppVehicles(schoolBuses);
    }
  }, [schoolBuses, setAppVehicles]);

  const currentSelectedBuses = useMemo(() => {
    return selectedVehicles.map(sv => schoolBuses.find(v => v.id === sv.id) || sv);
  }, [schoolBuses, selectedVehicles]);

  const metrics = useMemo(() => {
    let running = 0, idle = 0, parked = 0, offline = 0;
    schoolBuses.forEach(v => {
      const isOnline = !!v.is_online;
      const speed = v.current_speed || 0;
      const ignition = !!v.current_ignition;
      if (!isOnline) offline++;
      else if (speed > 0) running++;
      else if (ignition) idle++;
      else parked++;
    });
    return { running, idle, parked, offline, total: schoolBuses.length };
  }, [schoolBuses]);

  const filteredBuses = useMemo(() => {
    return schoolBuses.filter(v => {
      if (statusFilter) {
        const isOnline = !!v.is_online;
        const speed = v.current_speed || 0;
        const ignition = !!v.current_ignition;
        if (statusFilter === 'running') return isOnline && speed > 0;
        if (statusFilter === 'idle') return isOnline && speed === 0 && ignition;
        if (statusFilter === 'parked') return isOnline && speed === 0 && !ignition;
        if (statusFilter === 'offline') return !isOnline;
      }
      return true;
    });
  }, [schoolBuses, statusFilter]);

  const handleSelectBus = (bus) => {
    setSelectedVehicles(prev => {
      const isSelected = prev.some(v => v.id === bus.id);
      if (isSelected) {
        return prev.filter(v => v.id !== bus.id);
      } else {
        return [bus];
      }
    });
  };

  const handleStatusFilterToggle = (filterType) => {
    setStatusFilter(prev => prev === filterType ? null : filterType);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'row',
      height: 'calc(100vh - 70px)', // adjusted for new 70px topbar
      background: 'var(--bg-base)',
      overflow: 'hidden',
      fontFamily: 'var(--font-sans)',
      margin: '-24px' // negate main padding
    }}>

      {/* Left List Panel */}
      <div style={{
        width: '320px',
        background: 'var(--bg-card)',
        borderRight: '2px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        height: '100%',
        boxShadow: '4px 0 16px rgba(0,0,0,0.02)'
      }}>
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-light)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: user?.role === 'parent' ? '#D4A017' : 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
                {user?.role === 'parent' ? '🚍 My Child\'s Bus' : 'Live Fleet Status'}
              </h2>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {user?.role === 'parent' ? 'Real-time GPS Tracking' : `${filteredBuses.length} of ${schoolBuses.length} active buses`}
              </span>
            </div>
            <button
              onClick={() => refetch()}
              className="btn-ghost"
              style={{ padding: '6px', borderRadius: '8px' }}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* Bus List */}
        <div className="tracking-scroll" style={{
          flex: 1, overflowY: 'auto', padding: '12px',
          display: 'flex', flexDirection: 'column', gap: '8px'
        }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '8px', opacity: 0.5 }}>
              <RefreshCw size={20} color="var(--primary)" className="animate-spin" />
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Loading telemetry...</span>
            </div>
          ) : filteredBuses.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.4, textAlign: 'center', padding: '20px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>No buses found</span>
            </div>
          ) : (
            filteredBuses.map(v => {
              const isSelected = currentSelectedBuses.some(sv => sv.id === v.id);
              return (
                <div
                  key={v.id}
                  onClick={() => handleSelectBus(v)}
                  style={{
                    background: isSelected ? 'var(--bg-surface)' : 'var(--bg-card)',
                    border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border-light)'}`,
                    borderRadius: '12px',
                    padding: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: isSelected ? '0 4px 12px rgba(212,160,23,0.1)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)' }}>
                        {v.name}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {v.plate || 'No plate'} • {v.schoolName}
                      </div>
                    </div>
                    <span className={`badge ${v.is_online ? 'badge-online' : 'badge-offline'}`}>
                      {v.is_online ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <div style={{ marginTop: '8px', display: 'flex', justifyBetween: 'space-between', fontSize: '11px', color: 'var(--text-secondary)' }}>
                    <span>Next: {v.nextStop}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 600 }}>ETA: {v.eta}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Map Area */}
      <div style={{ flex: 1, height: '100%', position: 'relative' }}>
        <FleetMap
          vehicles={filteredBuses}
          selectedVehicles={currentSelectedBuses}
          onMarkerClick={handleSelectBus}
          onMultiTrackClick={handleSelectBus}
          showRoute={false}
          followSelected={true}
        />

        {/* Map Top Status Pills / Controls */}
        <div style={{
          position: 'absolute', top: '16px', left: '16px', zIndex: 999,
          display: 'flex', gap: '8px'
        }}>
          {user?.role === 'parent' ? (
            <div style={{
              background: '#1E2229',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              color: '#F59E0B',
              padding: '8px 16px',
              borderRadius: '20px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10B981', boxShadow: '0 0 8px #10B981' }} />
              📍 Tracking Student's School Bus
            </div>
          ) : (
            [
              { type: 'running', label: 'Running', count: metrics.running, color: 'var(--success)' },
              { type: 'idle', label: 'Idle', count: metrics.idle, color: 'var(--warning)' },
              { type: 'parked', label: 'Parked', count: metrics.parked, color: 'var(--primary)' },
              { type: 'offline', label: 'Offline', count: metrics.offline, color: 'var(--text-secondary)' },
            ].map(pill => {
              const isActive = statusFilter === pill.type;
              return (
                <button
                  key={pill.type}
                  onClick={() => handleStatusFilterToggle(pill.type)}
                  className="btn-ghost"
                  style={{
                    background: isActive ? 'var(--bg-surface)' : 'var(--bg-card)',
                    borderColor: isActive ? 'var(--primary)' : 'var(--border-light)',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                    fontSize: '12px',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: pill.color }} />
                  <span>{pill.label} ({pill.count})</span>
                </button>
              );
            })
          )}
        </div>

        {/* Floating Detail Card */}
        {currentSelectedBuses.length > 0 && (
          <div style={{
            position: 'absolute', top: '70px', right: '16px', bottom: '16px',
            width: '280px', zIndex: 999, display: 'flex', flexDirection: 'column', gap: '12px',
            overflowY: 'auto'
          }}>
            {currentSelectedBuses.map(bus => (
              <div key={bus.id} className="premium-card bg-white p-5" style={{ border: '2px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', margin: 0, fontFamily: 'var(--font-heading)' }}>
                      {bus.name}
                    </h3>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                      {bus.schoolName}
                    </p>
                  </div>
                  <button onClick={() => handleSelectBus(bus)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    <X size={16} />
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Current Stop:</span>
                    <span style={{ fontWeight: 600 }}>{bus.nextStop}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>ETA next stop:</span>
                    <span style={{ fontWeight: 600 }}>{bus.eta}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Student onboard:</span>
                    <span style={{ fontWeight: 600 }}>{bus.studentCount} students</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Driver:</span>
                    <span style={{ fontWeight: 600 }}>{bus.driverName}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Current Speed:</span>
                    <span style={{ fontWeight: 600 }}>{formatSpeed(bus.current_speed)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        .tracking-scroll::-webkit-scrollbar { width: 4px; }
        .tracking-scroll::-webkit-scrollbar-track { background: transparent; }
        .tracking-scroll::-webkit-scrollbar-thumb { background-color: var(--border-light); border-radius: 4px; }
      `}} />
    </div>
  );
};

export default TrackingPage;
