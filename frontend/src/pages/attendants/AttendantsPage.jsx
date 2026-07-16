import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, Edit2 } from 'lucide-react';
import axiosInstance from '../../api/axios';

const AttendantsPage = () => {
  const navigate = useNavigate();
  const [attendants, setAttendants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axiosInstance.get('/api/drivers-attendants/attendants')
      .then(res => {
        if (res.data && res.data.success) {
          const mapped = res.data.data.map(a => ({
            id: a.id,
            name: a.name,
            phone: a.phone || 'N/A',
            bus: a.assigned_vehicle_name || 'Unassigned',
            status: a.status || 'Active'
          }));
          setAttendants(mapped);
        }
      })
      .catch(err => console.error("Error fetching attendants:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredAttendants = attendants.filter(a => {
    const nameMatch = a.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const busMatch = a.bus?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return nameMatch || busMatch;
  });

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Bus Attendants
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage profiles and duties of bus attendants.
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/attendants/add')}>
          <Plus size={18} /> Add New Attendant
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
              placeholder="Search by name or bus..."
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
                <th>Attendant Name</th>
                <th>Phone</th>
                <th>Assigned Bus</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading attendants registry...
                  </td>
                </tr>
              ) : filteredAttendants.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No attendants registered in the system.
                  </td>
                </tr>
              ) : filteredAttendants.map(attendant => (
                <tr key={attendant.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {attendant.name[0]}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{attendant.name}</span>
                    </div>
                  </td>
                  <td>{attendant.phone}</td>
                  <td>{attendant.bus}</td>
                  <td>
                    <span className={`badge ${attendant.status === 'Active' ? 'badge-online' : 'badge-offline'}`}>
                      {attendant.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      onClick={() => navigate(`/attendants/edit/${attendant.id}`)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px' }}
                      title="Edit Attendant"
                    >
                      <Edit2 size={18} />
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

export default AttendantsPage;
