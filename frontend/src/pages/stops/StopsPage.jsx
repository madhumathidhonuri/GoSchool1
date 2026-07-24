import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, Download, Eye, Edit, Trash2, Users, MapPin, Phone, Mail, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axios';

const StopsPage = () => {
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStopId, setSelectedStopId] = useState(null);
  const [stopStudents, setStopStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchStops();
  }, []);

  const fetchStops = () => {
    setLoading(true);
    axiosInstance.get('/api/routes-stops/stops')
      .then(res => {
        if (res.data && res.data.success) {
          setStops(res.data.data);
        }
      })
      .catch(err => console.error("Error fetching stops:", err))
      .finally(() => setLoading(false));
  };

  const openViewStudents = (stopId) => {
    setSelectedStopId(stopId);
    setLoadingStudents(true);
    // Fetch students specifically assigned to this stop
    axiosInstance.get('/api/students-parents/students')
      .then(res => {
        if (res.data.success) {
          const assigned = res.data.data.filter(s => s.pickup_stop_id === stopId || s.drop_stop_id === stopId);
          setStopStudents(assigned);
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoadingStudents(false));
  };

  const deleteStop = async (id) => {
    if (window.confirm('Are you sure you want to delete this stop?')) {
      try {
        await axiosInstance.delete(`/api/routes-stops/stops/${id}`);
        fetchStops();
      } catch (err) {
        console.error('Delete failed', err);
      }
    }
  };

  const filteredStops = stops.filter(s => 
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.school_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalStops = stops.length;
  const activeStops = stops.filter(s => s.status !== 'Inactive').length;
  const totalAssigned = stops.reduce((sum, s) => sum + parseInt(s.students_count || 0), 0);
  const avgStudents = totalStops > 0 ? Math.round(totalAssigned / totalStops) : 0;

  // Stop Change Requests State
  const [showRequestsModal, setShowRequestsModal] = useState(false);
  const [stopRequests, setStopRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchStopRequests = () => {
    setLoadingRequests(true);
    axiosInstance.get('/api/students-parents/stop-change-requests')
      .then(res => {
        if (res.data && res.data.success) {
          setStopRequests(res.data.data || []);
        }
      })
      .catch(err => console.error('Error fetching stop change requests:', err))
      .finally(() => setLoadingRequests(false));
  };

  const handleUpdateRequestStatus = async (requestId, newStatus) => {
    try {
      setUpdatingId(requestId);
      const res = await axiosInstance.put(`/api/students-parents/stop-change-requests/${requestId}`, {
        status: newStatus
      });
      if (res.data && res.data.success) {
        fetchStopRequests();
      }
    } catch (err) {
      console.error('Failed to update request:', err);
      alert('Failed to update request status');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingRequestsCount = stopRequests.filter(r => r.status === 'Pending').length;

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            Bus Stops Management
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Configure designated pickup/drop coordinates, assign students, and track schedules.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            onClick={() => { setShowRequestsModal(true); fetchStopRequests(); }}
            style={{
              padding: '10px 18px',
              borderRadius: '12px',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              color: '#B45309',
              fontWeight: 700,
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              position: 'relative'
            }}
          >
            <MapPin size={18} /> Parent Stop Requests
            {pendingRequestsCount > 0 && (
              <span style={{ backgroundColor: '#EF4444', color: 'white', fontSize: '11px', fontWeight: 900, padding: '2px 8px', borderRadius: '10px' }}>
                {pendingRequestsCount} Pending
              </span>
            )}
          </button>
          <Link to="/stops/add" className="btn-primary" style={{ textDecoration: 'none' }}>
            <Plus size={18} /> Add New Stop
          </Link>
        </div>
      </div>

      {/* Dashboard Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Total Stops</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--primary-color)' }}>{totalStops}</div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Active Stops</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#10b981' }}>{activeStops}</div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Total Students Assigned</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#3b82f6' }}>{totalAssigned}</div>
        </div>
        <div className="premium-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 500 }}>Avg Students / Stop</div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#8b5cf6' }}>{avgStudents}</div>
        </div>
      </div>

      <div className="premium-card" style={{ padding: '20px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flex: 1, gap: '12px', minWidth: '300px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }}>
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Search by stop name or school..."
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
                <th>Stop Name</th>
                <th>School / Route</th>
                <th>Type</th>
                <th>Morning Pickup</th>
                <th>Evening Drop</th>
                <th>Students</th>
                <th>Classes</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    Loading stops registry...
                  </td>
                </tr>
              ) : filteredStops.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                    No bus stops configured in the system.
                  </td>
                </tr>
              ) : filteredStops.map(stop => (
                <tr key={stop.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{stop.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Code: {stop.stop_code || 'N/A'}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{stop.school_name || 'N/A'}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{stop.route_name || 'No Route'}</div>
                  </td>
                  <td>{stop.pickup_drop || 'Both'}</td>
                  <td>{stop.morning_arrival_time ? stop.morning_arrival_time.substring(0,5) : 'N/A'}</td>
                  <td>{stop.evening_arrival_time ? stop.evening_arrival_time.substring(0,5) : 'N/A'}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{stop.students_count || 0} Total</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {stop.boys_count || 0} B, {stop.girls_count || 0} G
                    </div>
                  </td>
                  <td style={{ maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {stop.classes_covered || 'N/A'}
                  </td>
                  <td>
                    <span style={{ 
                      padding: '4px 8px', borderRadius: '100px', fontSize: '12px', fontWeight: 600,
                      backgroundColor: stop.status === 'Inactive' ? '#fee2e2' : '#dcfce3',
                      color: stop.status === 'Inactive' ? '#ef4444' : '#10b981'
                    }}>
                      {stop.status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                      <Link to={`/stops/edit/${stop.id}`} className="btn-ghost" style={{ padding: '6px' }} title="Edit Stop">
                        <Edit size={16} />
                      </Link>
                      <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => openViewStudents(stop.id)} title="View Students">
                        <Users size={16} />
                      </button>
                      <button className="btn-ghost" style={{ padding: '6px' }} onClick={() => deleteStop(stop.id)} title="Delete Stop">
                        <Trash2 size={16} color="#ef4444" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Students Modal */}
      {selectedStopId && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
          <div className="premium-card animate-slide-up" style={{ width: '100%', maxWidth: '900px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Assigned Students</h2>
                <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0', fontSize: '13px' }}>
                  {stopStudents.length} Students ({stopStudents.filter(s => s.gender === 'Male').length} Boys, {stopStudents.filter(s => s.gender === 'Female').length} Girls)
                </p>
              </div>
              <button onClick={() => setSelectedStopId(null)} className="btn-ghost" style={{ padding: '8px' }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1 }}>
              {loadingStudents ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading students...</div>
              ) : stopStudents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>No students assigned to this stop.</div>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Student Name</th>
                      <th>Class</th>
                      <th>Parent Name</th>
                      <th>Mobile Number</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stopStudents.map(student => (
                      <tr key={student.id}>
                        <td>{student.admission_number || 'N/A'}</td>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{student.name}</td>
                        <td>{student.class} {student.section}</td>
                        <td>{student.parent_name || 'N/A'}</td>
                        <td>{student.parent_phone || 'N/A'}</td>
                        <td>
                          <button className="btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={() => setSelectedStudent(student)}>
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Student Profile Drawer */}
      {selectedStudent && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', justifyContent: 'flex-end' }}>
          <div className="premium-card animate-slide-up" style={{ width: '400px', height: '100vh', borderRadius: '0', overflowY: 'auto', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Student Profile</h2>
              <button onClick={() => setSelectedStudent(null)} className="btn-ghost" style={{ padding: '8px' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Student Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div><span style={{ color: 'var(--text-secondary)', width: '120px', display: 'inline-block' }}>Name:</span> <span style={{ fontWeight: 500 }}>{selectedStudent.name}</span></div>
                  <div><span style={{ color: 'var(--text-secondary)', width: '120px', display: 'inline-block' }}>Admission No:</span> <span>{selectedStudent.admission_number}</span></div>
                  <div><span style={{ color: 'var(--text-secondary)', width: '120px', display: 'inline-block' }}>Class:</span> <span>{selectedStudent.class} {selectedStudent.section}</span></div>
                  <div><span style={{ color: 'var(--text-secondary)', width: '120px', display: 'inline-block' }}>Gender:</span> <span>{selectedStudent.gender || 'N/A'}</span></div>
                </div>
              </div>

              <div style={{ height: '1px', backgroundColor: 'var(--border-color)' }}></div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Parent Information</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div><span style={{ color: 'var(--text-secondary)', width: '120px', display: 'inline-block' }}>Parent Name:</span> <span style={{ fontWeight: 500 }}>{selectedStudent.parent_name}</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Phone size={14} color="var(--text-secondary)"/> <span>{selectedStudent.parent_phone}</span></div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Mail size={14} color="var(--text-secondary)"/> <span>{selectedStudent.parent_email || 'N/A'}</span></div>
                </div>
              </div>
              
              <div style={{ height: '1px', backgroundColor: 'var(--border-color)' }}></div>

              <div>
                <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Transport Status</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div><span style={{ color: 'var(--text-secondary)', width: '120px', display: 'inline-block' }}>Status:</span> <span style={{ fontWeight: 500, color: '#10b981' }}>{selectedStudent.status || 'Active'}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Parent Stop Change Requests Modal */}
      {showRequestsModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(6px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px 20px', overflowY: 'auto' }}>
          <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px 32px', maxWidth: '780px', width: '100%', maxHeight: 'calc(100vh - 100px)', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.3)', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#D4A017', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
                    Parent Temporary Stop Change Requests
                  </h3>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Review, approve, or reject temporary stop switch requests submitted by parents
                  </div>
                </div>
              </div>
              <button onClick={() => setShowRequestsModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={22} />
              </button>
            </div>

            {loadingRequests ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Loading requests...</div>
            ) : stopRequests.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', fontStyle: 'italic' }}>
                No temporary stop change requests found.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {stopRequests.map(req => (
                  <div key={req.id} style={{ padding: '16px 20px', borderRadius: '16px', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 800, fontSize: '15px', color: '#0F172A' }}>{req.student_name}</span>
                        <span style={{ fontSize: '12px', color: '#64748B' }}>({req.class}-{req.section})</span>
                        <span style={{
                          padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase',
                          backgroundColor: req.status === 'Approved' ? '#DCFCE7' : req.status === 'Rejected' ? '#FEE2E2' : '#FEF3C7',
                          color: req.status === 'Approved' ? '#15803D' : req.status === 'Rejected' ? '#991B1B' : '#B45309'
                        }}>
                          {req.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#D4A017', fontWeight: 700, marginTop: '4px' }}>
                        Requested Stop: {req.requested_stop_name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>
                        Current Stop: {req.current_pickup_stop_name || 'Assigned Stop'} • Duration: <b>{new Date(req.start_date).toLocaleDateString()}</b> to <b>{new Date(req.end_date).toLocaleDateString()}</b>
                      </div>
                      {req.reason && (
                        <div style={{ fontSize: '12px', color: '#64748B', fontStyle: 'italic', marginTop: '4px' }}>
                          Reason: "{req.reason}"
                        </div>
                      )}
                      <div style={{ fontSize: '11px', color: '#94A3B8', marginTop: '4px' }}>
                        Parent: {req.parent_name || 'Parent'} ({req.parent_phone || 'N/A'})
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      {req.status !== 'Approved' && (
                        <button
                          onClick={() => handleUpdateRequestStatus(req.id, 'Approved')}
                          disabled={updatingId === req.id}
                          style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', backgroundColor: '#10B981', color: 'white', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}
                        >
                          Approve
                        </button>
                      )}
                      {req.status !== 'Rejected' && (
                        <button
                          onClick={() => handleUpdateRequestStatus(req.id, 'Rejected')}
                          disabled={updatingId === req.id}
                          style={{ padding: '8px 16px', borderRadius: '10px', border: 'none', backgroundColor: '#EF4444', color: 'white', fontWeight: 800, fontSize: '12px', cursor: 'pointer' }}
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StopsPage;
