import React, { useState } from 'react';
import { Search, Plus, Filter, Download } from 'lucide-react';

const MOCK_USERS = [
  { id: 1, username: 'superadmin', name: 'Main Admin', email: 'admin@fueltracks.in', role: 'Superadmin', status: 'Active' },
  { id: 2, username: 'dealer_abc', name: 'ABC Transport Partner', email: 'dealer@abclogistics.com', role: 'Dealer', status: 'Active' },
  { id: 3, username: 'cust_abc', name: 'City School System', email: 'customer@abcfleet.com', role: 'Customer', status: 'Active' }
];

const UsersPage = () => {
  const [users, setUsers] = useState(MOCK_USERS);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="animate-slide-up">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            System Users
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Manage core system accounts and security levels.
          </p>
        </div>
        <button className="btn-primary">
          <Plus size={18} /> Add User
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
              placeholder="Search by name, role..."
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
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</td>
                  <td>{user.username}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <span className={`badge ${user.status === 'Active' ? 'badge-online' : 'badge-offline'}`}>
                      {user.status}
                    </span>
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

export default UsersPage;
