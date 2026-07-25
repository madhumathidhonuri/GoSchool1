import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Filter, Download, ArrowLeft, ArrowRight, Edit, Trash2, X } from 'lucide-react';
import axiosInstance from '../../api/axios';

const SchoolsPage = () => {
  const navigate = useNavigate();
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [cityFilter, setCityFilter] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const filtersRef = useRef(null);
  const filterBtnRef = useRef(null);
  const [filterPos, setFilterPos] = useState({ top: 0, right: 0 });

  useEffect(() => {
    axiosInstance.get('/api/schools')
      .then(res => {
        if (res.data && res.data.success) {
          const mapped = res.data.data.map(s => ({
            ...s,
            manager: s.transport_manager,
            status: s.is_active ? 'Active' : 'Inactive'
          }));
          setSchools(mapped);
        }
      })
      .catch(err => console.error("Error fetching schools:", err))
      .finally(() => setLoading(false));
  }, []);

  // Close filter panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        filtersRef.current && !filtersRef.current.contains(e.target) &&
        filterBtnRef.current && !filterBtnRef.current.contains(e.target)
      ) {
        setShowFilters(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleFilters = () => {
    if (!showFilters && filterBtnRef.current) {
      const rect = filterBtnRef.current.getBoundingClientRect();
      setFilterPos({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right
      });
    }
    setShowFilters(prev => !prev);
  };

  const filteredSchools = schools.filter(school => {
    const nameMatch = school.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const codeMatch = school.code?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const cityMatch = school.city?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const matchesSearch = nameMatch || codeMatch || cityMatch;
    const matchesStatus = statusFilter === 'All' || school.status === statusFilter;
    const matchesCity = !cityFilter || school.city?.toLowerCase().includes(cityFilter.toLowerCase());
    const matchesState = !stateFilter || school.state?.toLowerCase().includes(stateFilter.toLowerCase());
    return matchesSearch && matchesStatus && matchesCity && matchesState;
  });

  const handleExportCSV = () => {
    const headers = ['School Name', 'Code', 'Principal', 'Transport Manager', 'Email', 'Phone', 'City', 'State', 'PIN Code', 'Status'];
    const rows = filteredSchools.map(s => [
      s.name || '',
      s.code || '',
      s.principal || '',
      s.manager || '',
      s.email || '',
      s.phone || '',
      s.city || '',
      s.state || '',
      s.pincode || '',
      s.status || ''
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `schools_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setCityFilter('');
    setStateFilter('');
    setStatusFilter('All');
    setSearchTerm('');
  };

  const hasActiveFilters = cityFilter || stateFilter || statusFilter !== 'All' || searchTerm;

  return (
    <div className="animate-slide-up">
      {/* Header Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Schools Directory
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage partner educational institutions and transport managers.
          </p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/schools/add')}>
          <Plus size={18} /> Add New School
        </button>
      </div>

      {/* Search + Actions Bar */}
      <div className="premium-card" style={{ padding: '20px', marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by school name, code, or city..."
              className="input-field"
              style={{ paddingLeft: '38px', borderRadius: '8px' }}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="input-field"
            style={{ width: '150px', borderRadius: '8px' }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            ref={filterBtnRef}
            className="btn-ghost"
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              background: showFilters ? 'var(--primary)' : '',
              color: showFilters ? '#fff' : '',
              border: showFilters ? '1px solid var(--primary)' : ''
            }}
            onClick={toggleFilters}
          >
            <Filter size={16} /> Filters
            {hasActiveFilters && (
              <span style={{
                background: 'var(--danger)', color: '#fff',
                borderRadius: '50%', width: '16px', height: '16px',
                fontSize: '10px', display: 'inline-flex', alignItems: 'center',
                justifyContent: 'center', marginLeft: '4px'
              }}>!</span>
            )}
          </button>

          <button
            className="btn-ghost"
            style={{ padding: '8px 16px', fontSize: '13px' }}
            onClick={handleExportCSV}
            title="Download filtered data as CSV"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Filter Dropdown Panel — rendered at root via fixed position */}
      {showFilters && (
        <div
          ref={filtersRef}
          style={{
            position: 'fixed',
            top: `${filterPos.top}px`,
            right: `${filterPos.right}px`,
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '20px',
            width: '300px',
            zIndex: 9999,
            boxShadow: '0 8px 32px rgba(0,0,0,0.18)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>Advanced Filters</span>
            <button
              type="button"
              onClick={() => setShowFilters(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
            >
              <X size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>City</label>
              <input
                type="text"
                className="input-field"
                placeholder="Filter by city..."
                value={cityFilter}
                onChange={e => setCityFilter(e.target.value)}
                style={{ borderRadius: '8px', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>State</label>
              <input
                type="text"
                className="input-field"
                placeholder="Filter by state..."
                value={stateFilter}
                onChange={e => setStateFilter(e.target.value)}
                style={{ borderRadius: '8px', fontSize: '13px' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Status</label>
              <select
                className="input-field"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{ borderRadius: '8px', fontSize: '13px', width: '100%' }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <button
                type="button"
                className="btn-ghost"
                style={{ flex: 1, fontSize: '13px', padding: '8px' }}
                onClick={clearFilters}
              >
                Clear All
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1, fontSize: '13px', padding: '8px' }}
                onClick={() => setShowFilters(false)}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active filter tags */}
      {hasActiveFilters && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {searchTerm && (
            <span style={{ background: 'var(--primary)', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Search: "{searchTerm}"
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setSearchTerm('')} />
            </span>
          )}
          {statusFilter !== 'All' && (
            <span style={{ background: 'var(--primary)', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              Status: {statusFilter}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setStatusFilter('All')} />
            </span>
          )}
          {cityFilter && (
            <span style={{ background: 'var(--primary)', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              City: {cityFilter}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setCityFilter('')} />
            </span>
          )}
          {stateFilter && (
            <span style={{ background: 'var(--primary)', color: '#fff', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              State: {stateFilter}
              <X size={12} style={{ cursor: 'pointer' }} onClick={() => setStateFilter('')} />
            </span>
          )}
          <span
            style={{ color: 'var(--danger)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer', border: '1px solid var(--danger)' }}
            onClick={clearFilters}
          >
            Clear all
          </span>
        </div>
      )}

      {/* Data Table */}
      <div className="premium-card" style={{ overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>School Details</th>
                <th>Code</th>
                <th>Principal</th>
                <th>Transport Manager</th>
                <th>Contact Details</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading schools from database...
                  </td>
                </tr>
              ) : filteredSchools.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No schools found matching the search criteria.
                  </td>
                </tr>
              ) : filteredSchools.map(school => (
                <tr key={school.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: 700, overflow: 'hidden', flexShrink: 0 }}>
                        {school.logo_url ? (
                          <img src={school.logo_url} alt={school.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        ) : (
                          school.name[0]
                        )}
                      </div>
                      <div>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{school.name}</span>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{school.address}</div>
                      </div>
                    </div>
                  </td>
                  <td>{school.code}</td>
                  <td>{school.principal}</td>
                  <td>{school.manager}</td>
                  <td>
                    <div>{school.email}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{school.phone}</div>
                  </td>
                  <td>{school.city}, {school.state}</td>
                  <td>
                    <span className={`badge ${school.status === 'Active' ? 'badge-online' : 'badge-offline'}`}>
                      {school.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                        title="Edit School"
                        onClick={() => navigate(`/schools/edit/${school.id}`)}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                        title="Delete School"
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

        {/* Pagination */}
        <div style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-light)' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Showing 1-{filteredSchools.length} of {filteredSchools.length} schools
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn-ghost" style={{ padding: '6px 12px' }} disabled><ArrowLeft size={16} /></button>
            <button className="btn-ghost" style={{ padding: '6px 12px' }} disabled><ArrowRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SchoolsPage;
