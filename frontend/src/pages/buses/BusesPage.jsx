import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, Bus, MoreHorizontal, Edit2, MapPin, RefreshCw, X, Loader2, AlertTriangle, CheckCircle, UserCircle } from 'lucide-react';
import axiosInstance from '../../api/axios';
import { useAuth } from '../../hooks/useAuth';

const BusesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  
  const [allDrivers, setAllDrivers] = useState([]);

  const [migrateModal, setMigrateModal] = useState(null);
  const [newDriverId, setNewDriverId] = useState('');
  const [migrateSubmitting, setMigrateSubmitting] = useState(false);
  const [migrateError, setMigrateError] = useState('');
  const [migrateSuccess, setMigrateSuccess] = useState('');

  const handleMigrate = async () => {
    setMigrateSubmitting(true);
    setMigrateError('');
    setMigrateSuccess('');
    try {
      await axiosInstance.post(`/api/vehicles/${migrateModal.id}/assign-driver`, { driverId: newDriverId });
      setMigrateSuccess('Driver changed successfully!');
      setTimeout(() => {
        setMigrateModal(null);
        setNewDriverId('');
        setMigrateSuccess('');
        window.location.reload();
      }, 1500);
    } catch (err) {
      setMigrateError(err.response?.data?.error || 'Driver change failed');
    } finally {
      setMigrateSubmitting(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = () => setActiveDropdown(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    axiosInstance.get('/api/vehicles')
      .then(res => {
        if (res.data && res.data.success) {
          const mapped = res.data.data.map(v => ({
            id: v.id,
            busNo: v.name || 'Unnamed Bus',
            regNo: v.plate || 'N/A',
            school: v.org_name || 'System Org',
            driver: v.driver_name || 'N/A',
            attendant: v.attendant_name || v.metadata?.attendantName || 'N/A',
            route: v.metadata?.route || 'Unassigned',
            capacity: v.metadata?.capacity || 'N/A',
            gpsStatus: v.is_online ? 'Online' : 'Offline',
            fitnessCert: 'Valid',
            pollutionCert: 'Valid',
            status: v.is_online ? 'Running' : 'Stopped'
          }));
          setBuses(mapped);
        }
      })
      .catch(err => console.error("Error fetching vehicles:", err))
      .finally(() => setLoading(false));

    // Fetch all drivers to populate the Change Driver dropdown
    axiosInstance.get('/api/drivers-attendants/drivers')
      .then(res => {
        if (res.data && res.data.success) {
          setAllDrivers(res.data.data.filter(d => d.status === 'Active'));
        }
      })
      .catch(err => console.error("Error fetching drivers:", err));
  }, []);

  const filteredBuses = buses.filter(bus => {
    const busNoMatch = bus.busNo?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const schoolMatch = bus.school?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return busNoMatch || schoolMatch;
  });

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Bus Fleet Management
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage school buses, registration details, compliance, and device telematics.
          </p>
        </div>
        {(user?.role === 'superadmin' || user?.role === 'dealer') && (
          <button className="btn-primary" onClick={() => navigate('/admin/vehicles/add')}>
            <Plus size={18} /> Add New Bus
          </button>
        )}
      </div>

      <div className="premium-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by bus number, school..."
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

      <div className="premium-card" style={{ overflow: 'visible' }}>
        <div className="data-table-container" style={{ overflow: 'visible' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Bus Details</th>
                <th>School</th>
                <th>Staff (Driver/Attendant)</th>
                <th>Route Details</th>
                <th>Capacity</th>
                <th>GPS status</th>
                <th>Compliance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading buses from database...
                  </td>
                </tr>
              ) : filteredBuses.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No school buses registered in the system.
                  </td>
                </tr>
              ) : filteredBuses.map(bus => (
                <tr key={bus.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '8px', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                        <Bus size={20} />
                      </div>
                      <div>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{bus.busNo}</span>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{bus.regNo}</div>
                      </div>
                    </div>
                  </td>
                  <td>{bus.school}</td>
                  <td>
                    <div>D: {bus.driver}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>A: {bus.attendant}</div>
                  </td>
                  <td>{bus.route}</td>
                  <td>{bus.capacity !== 'N/A' ? `${bus.capacity} seats` : 'N/A'}</td>
                  <td>
                    <span className={`badge ${bus.gpsStatus === 'Online' ? 'badge-online' : 'badge-offline'}`}>
                      {bus.gpsStatus}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '12px' }}>
                      <div>Fit: <span style={{ color: 'var(--success)', fontWeight: 600 }}>{bus.fitnessCert}</span></div>
                      <div>Pol: <span style={{ color: bus.pollutionCert === 'Expired' ? 'var(--danger)' : 'var(--success)', fontWeight: 600 }}>{bus.pollutionCert}</span></div>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${bus.status === 'Running' ? 'badge-online' : bus.status === 'Maintenance' ? 'badge-warning' : 'badge-offline'}`}>
                      {bus.status}
                    </span>
                  </td>
                  <td style={{ position: 'relative' }}>
                    <button 
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDropdown(activeDropdown === bus.id ? null : bus.id);
                      }}
                    >
                      <MoreHorizontal size={18} />
                    </button>
                    {activeDropdown === bus.id && (
                      <div style={{
                        position: 'absolute',
                        right: '0',
                        top: '100%',
                        background: 'white',
                        border: '1px solid #E2E8F0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        zIndex: 10,
                        minWidth: '160px',
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '4px 0'
                      }}>
                        <button
                          style={{ padding: '8px 16px', background: 'transparent', border: 'none', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: 'var(--text-primary)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdown(null);
                            navigate(`/buses/edit/${bus.id}`);
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <Edit2 size={16} /> Edit Bus
                        </button>
                        <button
                          style={{ padding: '8px 16px', background: 'transparent', border: 'none', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: 'var(--text-primary)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdown(null);
                            navigate(`/tracking?vehicleId=${bus.id}`);
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <MapPin size={16} /> Live Tracking
                        </button>
                        <button
                          style={{ padding: '8px 16px', background: 'transparent', border: 'none', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '14px', color: 'var(--text-primary)' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveDropdown(null);
                            setMigrateModal(bus);
                            setNewDriverId('');
                            setMigrateError('');
                            setMigrateSuccess('');
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface)'}
                          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                        >
                          <UserCircle size={16} /> Change Driver
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {migrateModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)' }}>
          <div style={{ background: '#FFF', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Change Assigned Driver</h2>
              <button onClick={() => setMigrateModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Select a new driver to assign to <strong>{migrateModal.busNo}</strong>.
            </p>
            {migrateError && <div style={{ padding: '12px', background: '#FEF2F2', color: '#DC2626', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center' }}><AlertTriangle size={16}/> {migrateError}</div>}
            {migrateSuccess && <div style={{ padding: '12px', background: '#ECFDF5', color: '#059669', borderRadius: '8px', marginBottom: '16px', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center' }}><CheckCircle size={16}/> {migrateSuccess}</div>}
            
            <select
              value={newDriverId}
              onChange={e => setNewDriverId(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #E2E8F0', borderRadius: '8px', marginBottom: '20px', boxSizing: 'border-box' }}
            >
              <option value="">-- Remove current driver / Assign None --</option>
              {allDrivers.map(d => (
                <option key={d.id} value={d.id}>{d.name} ({d.license_number})</option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setMigrateModal(null)} style={{ padding: '10px 16px', background: 'transparent', border: '1px solid #E2E8F0', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={handleMigrate} disabled={migrateSubmitting} style={{ padding: '10px 16px', background: '#f97316', color: '#FFF', border: 'none', borderRadius: '8px', cursor: migrateSubmitting ? 'not-allowed' : 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                {migrateSubmitting && <Loader2 size={16} className="animate-spin" />}
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusesPage;
