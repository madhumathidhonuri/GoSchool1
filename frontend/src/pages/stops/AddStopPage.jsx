import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, MapPin, Search, Plus, Trash2, Users, Settings2 } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axios';
import LocationPickerMap from '../../components/map/LocationPickerMap';

const AddStopPage = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [schools, setSchools] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    stop_code: '',
    school_id: '',
    route_id: '',
    pickup_drop: 'Both',
    status: 'Active',
    address: '',
    landmark: '',
    latitude: 0,
    longitude: 0,
    radius: 50,
    morning_arrival_time: '',
    evening_arrival_time: '',
    estimated_waiting_time: ''
  });

  const [selectedStudents, setSelectedStudents] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    // Fetch schools and routes
    const fetchData = async () => {
      try {
        const [schoolsRes, routesRes] = await Promise.all([
          axiosInstance.get('/api/schools'),
          axiosInstance.get('/api/routes-stops/routes')
        ]);
        if (schoolsRes.data.success) setSchools(schoolsRes.data.data);
        if (routesRes.data.success) setRoutes(routesRes.data.data);

        // Fetch stop details if editing
        if (isEditing) {
          const stopsRes = await axiosInstance.get('/api/routes-stops/stops');
          if (stopsRes.data.success) {
            const stop = stopsRes.data.data.find(s => s.id === id);
            if (stop) {
              setFormData({
                name: stop.name || '',
                stop_code: stop.stop_code || '',
                school_id: stop.school_id || '',
                route_id: stop.route_id || '',
                pickup_drop: stop.pickup_drop || 'Both',
                status: stop.status || 'Active',
                address: stop.address || '',
                landmark: stop.landmark || '',
                latitude: stop.latitude || 0,
                longitude: stop.longitude || 0,
                radius: stop.radius || 50,
                morning_arrival_time: stop.morning_arrival_time || '',
                evening_arrival_time: stop.evening_arrival_time || '',
                estimated_waiting_time: stop.estimated_waiting_time || ''
              });
            }
          }
        }
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    fetchData();
  }, [id, isEditing]);

  useEffect(() => {
    if (formData.school_id) {
      axiosInstance.get(`/api/students-parents/students?school_id=${formData.school_id}`)
        .then(res => {
          if (res.data.success) setStudents(res.data.data);
        })
        .catch(err => console.error(err));
    } else {
      setStudents([]);
    }
  }, [formData.school_id]);

  const handleSave = async (redirect = false) => {
    try {
      setLoading(true);
      const res = isEditing
        ? await axiosInstance.put(`/api/routes-stops/stops/${id}`, formData)
        : await axiosInstance.post('/api/routes-stops/stops', formData);

      if (res.data.success && selectedStudents.length > 0 && !isEditing) {
        await axiosInstance.post(`/api/routes-stops/stops/${res.data.data.id}/students`, {
          studentIds: selectedStudents,
          stopType: formData.pickup_drop
        });
      }
      alert(isEditing ? 'Stop updated successfully!' : 'Stop created successfully!');
      if (redirect) {
        navigate('/stops');
      } else {
        setFormData({ ...formData, name: '', stop_code: '' });
        setSelectedStudents([]);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to save stop.');
    } finally {
      setLoading(false);
    }
  };

  const toggleStudent = (id) => {
    if (selectedStudents.includes(id)) {
      setSelectedStudents(selectedStudents.filter(sid => sid !== id));
    } else {
      setSelectedStudents([...selectedStudents, id]);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
    s.admission_number?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="animate-slide-up" style={{ paddingBottom: '100px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => navigate('/stops')} className="btn-ghost" style={{ padding: '8px', borderRadius: '50%' }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {isEditing ? 'Edit Bus Stop' : 'Add New Bus Stop'}
            </h1>
            <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0 0', fontSize: '14px' }}>
              {isEditing ? 'Update the details of the bus stop.' : 'Create a new pickup or drop-off location.'}
            </p>
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', background: 'var(--bg-secondary)', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
          <Settings2 size={16} color="var(--text-secondary)" />
          <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>Advanced Mode</span>
          <input type="checkbox" checked={isAdvancedMode} onChange={(e) => setIsAdvancedMode(e.target.checked)} style={{ width: '16px', height: '16px', accentColor: 'var(--primary)', cursor: 'pointer', marginLeft: '4px' }} />
        </label>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Section 1: Stop Info */}
          <div className="premium-card" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>1. Stop Information</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label className="input-label">Stop Name *</label>
                <input className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="e.g. Green Park Entrance" />
              </div>
              <div>
                <label className="input-label">School</label>
                <select className="input-field" value={formData.school_id} onChange={e => setFormData({...formData, school_id: e.target.value})}>
                  <option value="">Select School</option>
                  {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              {isAdvancedMode && (
                <>
                  <div>
                    <label className="input-label">Stop Code</label>
                    <input className="input-field" value={formData.stop_code} onChange={e => setFormData({...formData, stop_code: e.target.value})} placeholder="e.g. GP-01" />
                  </div>
                  <div>
                    <label className="input-label">Route</label>
                    <select className="input-field" value={formData.route_id} onChange={e => setFormData({...formData, route_id: e.target.value})}>
                      <option value="">Select Route (Optional)</option>
                      {routes.map(r => <option key={r.id} value={r.id}>{r.name} ({r.route_code})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Stop Type</label>
                    <select className="input-field" value={formData.pickup_drop} onChange={e => setFormData({...formData, pickup_drop: e.target.value})}>
                      <option value="Pickup">Pickup Only</option>
                      <option value="Drop">Drop Only</option>
                      <option value="Both">Both</option>
                    </select>
                  </div>
                  <div>
                    <label className="input-label">Status</label>
                    <select className="input-field" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Section 2: Location */}
          <div className="premium-card" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>2. Location</h2>
            {isAdvancedMode && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <label className="input-label">Address</label>
                  <input className="input-field" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="Street address" />
                </div>
                <div>
                  <label className="input-label">Landmark</label>
                  <input className="input-field" value={formData.landmark} onChange={e => setFormData({...formData, landmark: e.target.value})} placeholder="Near building/park" />
                </div>
                <div>
                  <label className="input-label">Geofence Radius (meters)</label>
                  <input className="input-field" type="number" value={formData.radius} onChange={e => setFormData({...formData, radius: e.target.value})} />
                </div>
              </div>
            )}
            
            <div style={{ height: '350px', position: 'relative', zIndex: 1 }}>
              <LocationPickerMap 
                latitude={formData.latitude} 
                longitude={formData.longitude} 
                onLocationChange={(lat, lng) => setFormData({...formData, latitude: lat, longitude: lng})} 
              />
              <div style={{ position: 'absolute', bottom: '16px', left: '16px', backgroundColor: 'white', padding: '12px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', display: 'flex', gap: '12px', zIndex: 1000, border: '1px solid var(--border-color)' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Latitude</label>
                  <input type="number" step="any" className="input-field" style={{ padding: '4px 8px', width: '110px', fontSize: '13px' }} value={formData.latitude || ''} onChange={e => setFormData({...formData, latitude: parseFloat(e.target.value) || 0})} />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Longitude</label>
                  <input type="number" step="any" className="input-field" style={{ padding: '4px 8px', width: '110px', fontSize: '13px' }} value={formData.longitude || ''} onChange={e => setFormData({...formData, longitude: parseFloat(e.target.value) || 0})} />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Schedule */}
          {isAdvancedMode && (
            <div className="premium-card" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>3. Schedule</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                <div>
                  <label className="input-label">Morning Pickup Time</label>
                  <input className="input-field" type="time" value={formData.morning_arrival_time} onChange={e => setFormData({...formData, morning_arrival_time: e.target.value})} />
                </div>
                <div>
                  <label className="input-label">Evening Drop Time</label>
                  <input className="input-field" type="time" value={formData.evening_arrival_time} onChange={e => setFormData({...formData, evening_arrival_time: e.target.value})} />
                </div>
                <div>
                  <label className="input-label">Est. Waiting Time (mins)</label>
                  <input className="input-field" type="number" value={formData.estimated_waiting_time} onChange={e => setFormData({...formData, estimated_waiting_time: e.target.value})} />
                </div>
              </div>
            </div>
          )}

          {/* Section 4: Assign Students */}
          {isAdvancedMode && (
            <div className="premium-card" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>4. Assign Students</h2>
                <div style={{ backgroundColor: 'var(--primary-color)', color: 'white', padding: '4px 12px', borderRadius: '100px', fontSize: '13px', fontWeight: 600 }}>
                  {selectedStudents.length} Selected
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
                  <input 
                    className="input-field" 
                    style={{ paddingLeft: '36px' }} 
                    placeholder="Search students by name or ID..." 
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                  />
                </div>
                <button className="btn-secondary" onClick={() => setSelectedStudents(students.map(s => s.id))}>Select All</button>
                <button className="btn-ghost" onClick={() => setSelectedStudents([])}>Clear</button>
              </div>

              <div style={{ border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px' }}></th>
                      <th>Student Name</th>
                      <th>Class</th>
                      <th>Parent Contact</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                          {formData.school_id ? 'No students found.' : 'Select a school to view students.'}
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.slice(0, 10).map(s => (
                        <tr key={s.id} style={{ backgroundColor: selectedStudents.includes(s.id) ? 'rgba(217,119,6,0.05)' : 'transparent' }}>
                          <td>
                            <input 
                              type="checkbox" 
                              checked={selectedStudents.includes(s.id)}
                              onChange={() => toggleStudent(s.id)}
                              style={{ width: '16px', height: '16px', accentColor: 'var(--primary-color)' }}
                            />
                          </td>
                          <td>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>ID: {s.admission_number || 'N/A'}</div>
                          </td>
                          <td>{s.class} {s.section}</td>
                          <td>
                            <div>{s.parent_name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{s.parent_phone}</div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {filteredStudents.length > 10 && (
                <p style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '12px' }}>
                  Showing 10 of {filteredStudents.length} students. Use search to find more.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar - Summary */}
        <div>
          <div className="premium-card" style={{ padding: '24px', position: 'sticky', top: '24px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Stop Summary</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Total Students</span>
                <span style={{ fontSize: '20px', fontWeight: 700 }}>{selectedStudents.length}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Stop Type</span>
                <span style={{ fontWeight: 600 }}>{formData.pickup_drop}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-secondary)' }}>School</span>
                <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '150px' }}>
                  {schools.find(s => s.id === formData.school_id)?.name || 'Not Selected'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center' }} 
                onClick={() => handleSave(true)}
                disabled={loading || !formData.name}
              >
                {loading ? 'Saving...' : 'Save & Close'}
              </button>
              <button 
                className="btn-secondary" 
                style={{ width: '100%', justifyContent: 'center' }} 
                onClick={() => handleSave(false)}
                disabled={loading || !formData.name}
              >
                Save & Add Another
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddStopPage;
