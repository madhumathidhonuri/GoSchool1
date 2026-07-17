import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, Download, Edit2, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axios';

const ParentsPage = () => {
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchParents = () => {
    setLoading(true);
    axiosInstance.get('/api/students-parents/parents')
      .then(res => {
        if (res.data && res.data.success) {
          const mapped = res.data.data.map(p => ({
            id: p.id,
            name: p.name,
            phone: p.phone,
            email: p.email || 'N/A',
            children: p.children_names || 'N/A',
            bus: p.vehicle_names || 'Unassigned',
            pref: p.notification_preference || 'SMS, Push'
          }));
          setParents(mapped);
        }
      })
      .catch(err => console.error("Error fetching parents:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchParents(); }, []);

  const deleteParent = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete parent "${name}"? This cannot be undone.`)) return;
    try {
      await axiosInstance.delete(`/api/students-parents/parents/${id}`);
      setParents(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      console.error('Delete parent failed', err);
      alert(err.response?.data?.error || 'Failed to delete parent.');
    }
  };

  const filteredParents = parents.filter(p => {
    const nameMatch = p.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const childMatch = p.children?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return nameMatch || childMatch;
  });

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Parents Registry
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage parent contacts, linked children, notifications, and alert preferences.
          </p>
        </div>
        <Link to="/parents/add" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} /> Add New Parent
        </Link>
      </div>

      <div className="premium-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by parent name or child..."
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
                <th>Parent Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Children (Class)</th>
                <th>Assigned Bus</th>
                <th>Notification Preference</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading parents registry...
                  </td>
                </tr>
              ) : filteredParents.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No parents registered in the system.
                  </td>
                </tr>
              ) : filteredParents.map(parent => (
                <tr key={parent.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {parent.name[0]}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{parent.name}</span>
                    </div>
                  </td>
                  <td>{parent.phone}</td>
                  <td>{parent.email}</td>
                  <td>{parent.children}</td>
                  <td>{parent.bus}</td>
                  <td>
                    <span className="badge badge-info">
                      {parent.pref}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                      <Link to={`/parents/edit/${parent.id}`} className="action-btn" title="Edit Parent">
                        <Edit2 size={16} />
                      </Link>
                      <button
                        className="btn-ghost"
                        style={{ padding: '6px', color: '#ef4444' }}
                        title="Delete Parent"
                        onClick={() => deleteParent(parent.id, parent.name)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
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

export default ParentsPage;
