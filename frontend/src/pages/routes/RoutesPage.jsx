import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, Edit2, Trash2, Eye, Map, Navigation } from 'lucide-react';
import axiosInstance from '../../api/axios';

const RoutesPage = () => {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    axiosInstance.get('/api/routes-stops/routes')
      .then(res => {
        if (res.data && res.data.success) {
          const mapped = res.data.data.map(r => {
            const allocs = r.allocations || [];
            const busCount = allocs.length;
            const busNames = allocs.map(a => a.vehicle_name).filter(Boolean).join(', ');

            return {
              id: r.id,
              name: r.name,
              code: r.route_code || 'N/A',
              school: r.school_name || 'System Org',
              busCount: busCount,
              busNames: busNames || 'No buses allocated',
              stops: parseInt(r.total_stops || 0),
              distance: r.distance ? `${r.distance} km` : 'N/A',
              eta: r.estimated_time ? `${r.estimated_time} mins` : 'N/A',
              status: r.status || 'Active',
              allocations: allocs
            };
          });
          setRoutes(mapped);
        }
      })
      .catch(err => console.error("Error fetching routes:", err))
      .finally(() => setLoading(false));
  }, []);

  const deleteRoute = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete route "${name}"? This cannot be undone.`)) return;
    try {
      await axiosInstance.delete(`/api/routes-stops/routes/${id}`);
      setRoutes(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error('Delete route failed', err);
      alert(err.response?.data?.error || 'Failed to delete route.');
    }
  };

  const filteredRoutes = routes.filter(r => {
    const nameMatch = r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const schoolMatch = r.school?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return nameMatch || schoolMatch;
  });

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this route?')) return;
    try {
      await axiosInstance.delete(`/api/routes-stops/routes/${id}`);
      setRoutes(routes.filter(r => r.id !== id));
    } catch (err) {
      console.error("Error deleting route:", err);
      alert(err.response?.data?.message || 'Failed to delete route');
    }
  };

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Routes Configuration
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage transport routes, assign buses, drivers, attendants, and stops.
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/routes/add')}>
          <Plus size={18} /> Add New Route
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
              placeholder="Search routes or schools..."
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
                <th>Route Name</th>
                <th>Route Code</th>
                <th>School</th>
                <th>Assigned Buses</th>
                <th>Total Stops</th>
                <th>Distance</th>
                <th>Estimated Time</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading routes configuration...
                  </td>
                </tr>
              ) : filteredRoutes.length === 0 ? (
                <tr>
                  <td colSpan="11" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No transport routes mapped in the system.
                  </td>
                </tr>
              ) : filteredRoutes.map(route => (
                <tr key={route.id} className="hover-row">
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Navigation size={18} color="var(--primary)" />
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{route.name}</span>
                    </div>
                  </td>
                  <td><span style={{ fontFamily: 'monospace', background: 'var(--bg-secondary)', padding: '2px 6px', borderRadius: '4px' }}>{route.code}</span></td>
                  <td>{route.school}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600 }}>{route.busCount} Buses</span>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{route.busNames}</span>
                    </div>
                  </td>
                  <td>{route.stops}</td>
                  <td>{route.distance}</td>
                  <td>{route.eta}</td>
                  <td>
                    <span className={`badge ${route.status === 'Active' ? 'badge-online' : 'badge-offline'}`}>
                      {route.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button 
                        onClick={() => navigate(`/routes/live/${route.id}`)}
                        className="btn-ghost" 
                        style={{ padding: '6px', color: 'var(--primary)' }}
                        title="Live Track"
                      >
                        <Map size={18} />
                      </button>
                      <button 
                        onClick={() => navigate(`/routes/edit/${route.id}`)}
                        className="btn-ghost" 
                        style={{ padding: '6px', color: 'var(--text-secondary)' }}
                        title="Edit Route"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(route.id)}
                        className="btn-ghost" 
                        style={{ padding: '6px', color: 'var(--error)' }}
                        title="Delete Route"
                        onClick={() => deleteRoute(route.id, route.name)}
                      >
                        <Trash2 size={18} />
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

export default RoutesPage;
