import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, Download, ArrowLeft, ArrowRight, Edit, Trash2 } from 'lucide-react';
import axiosInstance from '../../api/axios';
import * as adminApi from '../../api/adminApi';
import AddUserModal from '../../components/modals/AddUserModal';

const SchoolAdminsPage = () => {
  const [rawAdmins, setRawAdmins] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, orgsRes] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getOrgs()
      ]);
      if (usersRes.success) setRawAdmins(usersRes.data);
      if (orgsRes.success) setOrgs(orgsRes.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateOrUpdate = async (payload) => {
    if (selectedUserForEdit) {
      await adminApi.updateUser(selectedUserForEdit.id, payload);
    } else {
      await adminApi.createUser(payload);
    }
    fetchData();
  };

  const handleDelete = async (userId) => {
    if (window.confirm('Are you sure you want to delete this administrator?')) {
      try {
        await adminApi.deleteUser(userId);
        fetchData();
      } catch (err) {
        alert('Failed to delete administrator.');
      }
    }
  };

  const mappedAdmins = rawAdmins.map(u => ({
    ...u,
    id: u.id,
    name: u.name || 'Unnamed Staff',
    school: u.orgName || 'N/A',
    email: u.email,
    phone: u.phone || 'N/A',
    displayRole: u.role.charAt(0).toUpperCase() + u.role.slice(1),
    status: u.is_active !== false ? 'Active' : 'Inactive'
  }));

  const filteredAdmins = mappedAdmins.filter(admin => {
    const nameMatch = admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const schoolMatch = admin.school?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const roleMatch = admin.displayRole?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    return nameMatch || schoolMatch || roleMatch;
  });

  return (
    <div className="animate-slide-up">
      {/* Modal */}
      {modalOpen && (
        <AddUserModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={handleCreateOrUpdate}
          editingUser={selectedUserForEdit}
          orgs={orgs}
        />
      )}
      {/* Header Area */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            School Administrators
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage staff members, roles, and access credentials for each school.
          </p>
        </div>
        <button className="btn-primary" onClick={() => {
          setSelectedUserForEdit(null);
          setModalOpen(true);
        }}>
          <Plus size={18} /> Add Administrator
        </button>
      </div>

      {/* Filters */}
      <div className="premium-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by admin name, school, or role..."
              className="input-field"
              style={{ paddingLeft: '38px', borderRadius: '8px' }}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-ghost" style={{ padding: '8px 16px', fontSize: '13px' }}>
            <Filter size={16} /> Filters
          </button>
          <button className="btn-ghost" style={{ padding: '8px 16px', fontSize: '13px' }}>
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="premium-card" style={{ overflow: 'hidden' }}>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Administrator Details</th>
                <th>School</th>
                <th>Role</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading administrators from database...
                  </td>
                </tr>
              ) : filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No administrators found.
                  </td>
                </tr>
              ) : filteredAdmins.map(admin => (
                <tr key={admin.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-surface)', border: '1px solid var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {admin.name[0]}
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{admin.name}</span>
                    </div>
                  </td>
                  <td>{admin.school}</td>
                  <td>{admin.role}</td>
                  <td>{admin.email}</td>
                  <td>{admin.phone}</td>
                  <td>
                    <span className={`badge ${admin.status === 'Active' ? 'badge-online' : 'badge-offline'}`}>
                      {admin.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => {
                          const rawAdmin = rawAdmins.find(r => r.id === admin.id);
                          setSelectedUserForEdit(rawAdmin);
                          setModalOpen(true);
                        }}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(admin.id)}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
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

export default SchoolAdminsPage;
