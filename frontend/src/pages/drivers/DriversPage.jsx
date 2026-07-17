import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, User, Edit2, Trash2 } from 'lucide-react';
import axiosInstance from '../../api/axios';

const DriversPage = () => {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDrivers = () => {
    setLoading(true);
    axiosInstance.get('/api/drivers-attendants/drivers')
      .then(res => {
        if (res.data && res.data.success) {
          const mapped = res.data.data.map(d => ({
            id: d.id,
            name: d.name,
            license: d.license_number,
            phone: d.phone || 'N/A',
            experience: d.experience || 'N/A',
            bus: d.assigned_vehicle_name || 'Unassigned',
            medicalExpiry: d.medical_expiry ? new Date(d.medical_expiry).toLocaleDateString() : 'N/A',
            status: d.status || 'Active'
          }));
          setDrivers(mapped);
        }
      })
      .catch(err => console.error("Error fetching drivers:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDrivers(); }, []);

  const deleteDriver = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete driver "${name}"?`)) return;
    try {
      await axiosInstance.delete(`/api/drivers-attendants/drivers/${id}`);
      setDrivers(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete driver.');
    }
  };

  const filteredDrivers = drivers.filter(d => {
    const nameMatch = d.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const busMatch = d.bus?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return nameMatch || busMatch;
  });

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Drivers Registry
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage driver profiles, licensing status, experience records, and medical certifications.
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/drivers/add')}>
          <Plus size={18} /> Add New Driver
        </button>
      </div>

      <div className="premium-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by driver name or bus number..."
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

      <div className="premium-card" style={{ overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Driver Name</th>
                <th>License Number</th>
                <th>Phone</th>
                <th>Experience</th>
                <th>Assigned Bus</th>
                <th>Medical Expiry</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading drivers registry...
                  </td>
                </tr>
              ) : filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No drivers registered in the system.
                  </td>
                </tr>
              ) : filteredDrivers.map(driver => (
                <tr key={driver.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {driver.name[0]}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{driver.name}</span>
                    </div>
                  </td>
                  <td>{driver.license}</td>
                  <td>{driver.phone}</td>
                  <td>{driver.experience}</td>
                  <td>{driver.bus}</td>
                  <td>{driver.medicalExpiry}</td>
                  <td>
                    <span className={`badge ${driver.status === 'Active' ? 'badge-online' : 'badge-offline'}`}>
                      {driver.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => navigate(`/drivers/edit/${driver.id}`)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px' }}
                      title="Edit Driver"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => deleteDriver(driver.id, driver.name)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '4px' }}
                      title="Delete Driver"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DriversPage;
