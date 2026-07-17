import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Plus, Trash2, ArrowUp, ArrowDown, MapPin, Settings2 } from 'lucide-react';
import axiosInstance from '../../api/axios';

const AddRoutePage = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isAdvancedMode, setIsAdvancedMode] = useState(false);

  // Dropdown data
  const [schools, setSchools] = useState([]);
  const [buses, setBuses] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [attendants, setAttendants] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    route_code: '',
    school_id: '',
    route_type: 'Both',
    status: 'Active',
    vehicle_id: '', // Deprecated in favor of busAllocations
    driver_id: '',
    attendant_id: '',
    backup_bus_id: '',
    start_time: '',
    end_time: '',
    distance: '',
    estimated_time: '',
    max_students: '',
    enable_parent_notifications: false,
    enable_student_attendance: false,
    emergency_contact_number: '',
    route_notes: ''
  });

  // Stops State
  const [stops, setStops] = useState([
    { name: 'Depot (Start)', morning_arrival_time: '', morning_departure_time: '', evening_arrival_time: '', evening_departure_time: '', pickup_drop: 'Both' },
    { name: 'School (End)', morning_arrival_time: '', morning_departure_time: '', evening_arrival_time: '', evening_departure_time: '', pickup_drop: 'Both' }
  ]);

  // Bus Allocations State
  const [busAllocations, setBusAllocations] = useState([
    { vehicle_id: '', driver_id: '', attendant_id: '', backup_bus_id: '', start_time: '', end_time: '' }
  ]);

  useEffect(() => {
    const fetchDropdowns = async () => {
      try {
        const [schoolsRes, vehiclesRes, driversRes, attendantsRes] = await Promise.all([
          axiosInstance.get('/api/schools'),
          axiosInstance.get('/api/vehicles'),
          axiosInstance.get('/api/drivers-attendants/drivers'),
          axiosInstance.get('/api/drivers-attendants/attendants')
        ]);
        if (schoolsRes.data.success) setSchools(schoolsRes.data.data);
        if (vehiclesRes.data.success) setBuses(vehiclesRes.data.data);
        if (driversRes.data.success) setDrivers(driversRes.data.data);
        if (attendantsRes.data.success) setAttendants(attendantsRes.data.data);
      } catch (err) {
        console.error('Error fetching dropdowns:', err);
      }
    };
    fetchDropdowns();

    // Prefill form if editing
    if (id) {
      axiosInstance.get('/api/routes-stops/routes')
        .then(res => {
          if (res.data.success) {
            const route = res.data.data.find(r => r.id === id);
            if (route) {
              setFormData({
                name: route.name || '',
                route_code: route.route_code || '',
                school_id: route.school_id || '',
                route_type: route.route_type || 'Both',
                status: route.status || 'Active',
                vehicle_id: route.vehicle_id || '',
                driver_id: route.driver_id || '',
                attendant_id: route.attendant_id || '',
                backup_bus_id: route.backup_bus_id || '',
                start_time: route.start_time || '',
                end_time: route.end_time || '',
                distance: route.distance || '',
                estimated_time: route.estimated_time || '',
                max_students: route.max_students || '',
                enable_parent_notifications: route.enable_parent_notifications || false,
                enable_student_attendance: route.enable_student_attendance || false,
                emergency_contact_number: route.emergency_contact_number || '',
                route_notes: route.route_notes || ''
              });
              if (route.allocations && route.allocations.length > 0) {
                setBusAllocations(route.allocations.map(a => ({
                  vehicle_id: a.vehicle_id || '',
                  driver_id: a.driver_id || '',
                  attendant_id: a.attendant_id || '',
                  backup_bus_id: a.backup_bus_id || '',
                  start_time: a.start_time || '',
                  end_time: a.end_time || ''
                })));
              }
            }
          }
        })
        .catch(err => console.error('Error fetching route for edit:', err));
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleStopChange = (index, field, value) => {
    const updated = [...stops];
    updated[index][field] = value;
    setStops(updated);
  };

  const addStop = () => {
    const newStop = { name: '', morning_arrival_time: '', morning_departure_time: '', evening_arrival_time: '', evening_departure_time: '', pickup_drop: 'Both' };
    setStops([...stops.slice(0, stops.length - 1), newStop, stops[stops.length - 1]]);
  };

  const removeStop = (index) => {
    if (stops.length <= 2) return;
    const updated = stops.filter((_, i) => i !== index);
    setStops(updated);
  };

  const moveStop = (index, direction) => {
    if (direction === 'up' && index > 0) {
      const updated = [...stops];
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
      setStops(updated);
    } else if (direction === 'down' && index < stops.length - 1) {
      const updated = [...stops];
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
      setStops(updated);
    }
  };

  const handleAllocationChange = (index, field, value) => {
    const updated = [...busAllocations];
    updated[index][field] = value;
    setBusAllocations(updated);
  };

  const addBusAllocation = () => {
    setBusAllocations([...busAllocations, { vehicle_id: '', driver_id: '', attendant_id: '', backup_bus_id: '', start_time: '', end_time: '' }]);
  };

  const removeBusAllocation = (index) => {
    setBusAllocations(busAllocations.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e, action = 'save') => {
    e.preventDefault();
    if (!formData.name || !formData.route_code) {
      setError('Please fill in all required route details marked with *');
      return;
    }
    if (busAllocations.some(a => !a.vehicle_id || !a.driver_id)) {
      setError('Please select a Bus and Driver for all allocations.');
      return;
    }
    if (stops.length < 2) {
      setError('A route must have at least 2 stops.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        distance: formData.distance,
        estimated_time: formData.estimated_time,
        bus_allocations: busAllocations
      };

      const res = isEditing
        ? await axiosInstance.put(`/api/routes-stops/routes/${id}`, payload)
        : await axiosInstance.post('/api/routes-stops/routes', payload);
      if (res.data.success) {
        const routeId = res.data.data.id;
        
        // Save stops via bulk update
        const stopsPayload = stops.map((s, idx) => ({ 
          ...s, 
          stop_order: idx + 1,
          morning_arrival_time: s.pickup_drop !== 'Drop' ? s.morning_arrival_time : null,
          morning_departure_time: s.pickup_drop !== 'Drop' ? s.morning_departure_time : null,
          evening_arrival_time: s.pickup_drop !== 'Pickup' ? s.evening_arrival_time : null,
          evening_departure_time: s.pickup_drop !== 'Pickup' ? s.evening_departure_time : null
        }));
        await axiosInstance.put(`/api/routes-stops/routes/${routeId}/stops/bulk`, { stops: stopsPayload });

        if (action === 'saveAndAdd') {
          setFormData({ ...formData, name: '', route_code: '' });
          setStops([{ name: 'Depot (Start)', morning_arrival_time: '', morning_departure_time: '', evening_arrival_time: '', evening_departure_time: '', pickup_drop: 'Both' }, { name: 'School (End)', morning_arrival_time: '', morning_departure_time: '', evening_arrival_time: '', evening_departure_time: '', pickup_drop: 'Both' }]);
          window.scrollTo(0,0);
        } else {
          navigate('/routes');
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error saving route');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-slide-up" style={{ maxWidth: '1300px', margin: '0 auto' }}>
      <button className="btn-ghost" onClick={() => navigate('/routes')} style={{ padding: 0, marginBottom: '20px', color: 'var(--text-secondary)' }}>
        <ArrowLeft size={20} style={{ marginRight: '8px' }}/> Back to Routes Configuration
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-heading)', margin: 0 }}>
            {isEditing ? 'Edit Route' : 'Add New Route'}
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {isEditing ? 'Update route details, stops, and bus allocations.' : 'Create a new route profile, assign vehicles, and define bus stops.'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginRight: '8px', background: 'var(--bg-secondary)', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--border-color)' }}>
            <Settings2 size={16} color="var(--text-secondary)" />
            <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>Advanced Mode</span>
            <input type="checkbox" checked={isAdvancedMode} onChange={(e) => setIsAdvancedMode(e.target.checked)} style={{ width: '16px', height: '16px', accentColor: 'var(--primary)', cursor: 'pointer', marginLeft: '4px' }} />
          </label>
          <button className="btn-ghost" onClick={() => navigate('/routes')}>Cancel</button>
          <button className="btn-ghost" onClick={(e) => handleSubmit(e, 'saveAndAdd')} disabled={loading}>
            Save & Add Another
          </button>
          <button className="btn-primary" onClick={(e) => handleSubmit(e, 'save')} disabled={loading}>
            <Save size={18} /> {loading ? 'Saving...' : 'Save Route'}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '16px', background: '#ffebee', color: '#c62828', borderRadius: '8px', marginBottom: '24px', fontWeight: 500 }}>
          {error}
        </div>
      )}

      {/* Section 1: Route Details */}
      <div className="premium-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          1. Route Details
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
          <div>
            <label className="form-label">Route Name *</label>
            <input type="text" name="name" className="input-field" value={formData.name} onChange={handleChange} placeholder="e.g. Route A - Morning" />
          </div>
          <div>
            <label className="form-label">Route Code *</label>
            <input type="text" name="route_code" className="input-field" value={formData.route_code} onChange={handleChange} placeholder="e.g. RT-101" />
          </div>
          <div>
            <label className="form-label">School (Optional)</label>
            <select name="school_id" className="input-field" value={formData.school_id} onChange={handleChange}>
              <option value="">Select a School...</option>
              {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          {isAdvancedMode && (
            <>
              <div>
                <label className="form-label">Route Type</label>
                <select name="route_type" className="input-field" value={formData.route_type} onChange={handleChange}>
                  <option value="Morning Pickup">Morning Pickup</option>
                  <option value="Afternoon Drop">Afternoon Drop</option>
                  <option value="Both">Both</option>
                </select>
              </div>
              <div>
                <label className="form-label">Status</label>
                <select name="status" className="input-field" value={formData.status} onChange={handleChange}>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Section 2: Bus Allocations */}
      <div className="premium-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
            2. Bus & Crew Allocations
          </h2>
          <button className="btn-ghost" onClick={addBusAllocation} type="button" style={{ color: 'var(--primary)', padding: '6px 12px' }}>
            <Plus size={16} style={{ marginRight: '6px' }} /> Add Bus to Route
          </button>
        </div>
        
        {busAllocations.map((alloc, index) => {
          const selectedBus = buses.find(b => b.id.toString() === alloc.vehicle_id.toString());
          const selectedDriver = drivers.find(d => d.id.toString() === alloc.driver_id.toString());
          
          return (
            <div key={index} style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', marginBottom: '16px', position: 'relative' }}>
              {busAllocations.length > 1 && (
                <button 
                  type="button" 
                  onClick={() => removeBusAllocation(index)} 
                  style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}
                >
                  <Trash2 size={18} />
                </button>
              )}
              <h3 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 16px 0' }}>Bus Allocation {index + 1}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                <div>
                  <label className="form-label">Assigned Bus *</label>
                  <select className="input-field" value={alloc.vehicle_id} onChange={(e) => handleAllocationChange(index, 'vehicle_id', e.target.value)}>
                    <option value="">Select a Bus...</option>
                    {buses.map(b => <option key={b.id} value={b.id}>{b.name} ({b.plate})</option>)}
                  </select>
                  {selectedBus && (
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                      Vehicle No: {selectedBus.plate} &bull; Capacity: {selectedBus.capacity || 'N/A'} seats
                    </p>
                  )}
                </div>
                <div>
                  <label className="form-label">Assigned Driver *</label>
                  <select className="input-field" value={alloc.driver_id} onChange={(e) => handleAllocationChange(index, 'driver_id', e.target.value)}>
                    <option value="">Select a Driver...</option>
                    {drivers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  {selectedDriver && (
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px' }}>
                      Phone: {selectedDriver.phone || 'N/A'} &bull; License: {selectedDriver.license_number || 'N/A'}
                    </p>
                  )}
                </div>
                {isAdvancedMode && (
                  <>
                    <div>
                      <label className="form-label">Assigned Attendant</label>
                      <select className="input-field" value={alloc.attendant_id} onChange={(e) => handleAllocationChange(index, 'attendant_id', e.target.value)}>
                        <option value="">Select an Attendant... (Optional)</option>
                        {attendants.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Backup Bus (Optional)</label>
                      <select className="input-field" value={alloc.backup_bus_id} onChange={(e) => handleAllocationChange(index, 'backup_bus_id', e.target.value)}>
                        <option value="">None</option>
                        {buses.map(b => <option key={b.id} value={b.id}>{b.name} ({b.plate})</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Start Time</label>
                      <input type="time" className="input-field" value={alloc.start_time} onChange={(e) => handleAllocationChange(index, 'start_time', e.target.value)} />
                    </div>
                    <div>
                      <label className="form-label">End Time</label>
                      <input type="time" className="input-field" value={alloc.end_time} onChange={(e) => handleAllocationChange(index, 'end_time', e.target.value)} />
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Section 3: Route Schedule */}
      {isAdvancedMode && (
        <div className="premium-card" style={{ padding: '24px', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            3. Route Schedule
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            <div>
              <label className="form-label">Overall Start Time (Optional)</label>
              <input type="time" name="start_time" className="input-field" value={formData.start_time} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">Overall End Time (Optional)</label>
              <input type="time" name="end_time" className="input-field" value={formData.end_time} onChange={handleChange} />
            </div>
            <div>
              <label className="form-label">Total Distance (km)</label>
              <input type="number" step="0.1" name="distance" className="input-field" value={formData.distance} onChange={handleChange} placeholder="e.g. 15.5" />
            </div>
            <div>
              <label className="form-label">Est. Duration (mins)</label>
              <input type="number" name="estimated_time" className="input-field" value={formData.estimated_time} onChange={handleChange} placeholder="e.g. 45" />
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Route Stops */}
      <div className="premium-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>
            4. Route Stops
          </h2>
          <button className="btn-ghost" onClick={addStop} type="button" style={{ color: 'var(--primary)', padding: '6px 12px' }}>
            <Plus size={16} style={{ marginRight: '6px' }} /> Add Stop
          </button>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {stops.map((stop, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '16px', background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px' }}>
                {index + 1}
              </div>
              <div style={{ flex: 1, position: 'relative' }}>
                <MapPin size={18} color="var(--primary)" style={{ position: 'absolute', left: '12px', top: '10px' }} />
                <input type="text" className="input-field" style={{ paddingLeft: '40px', margin: 0, width: '100%' }} value={stop.name} onChange={(e) => handleStopChange(index, 'name', e.target.value)} placeholder="Enter Stop Name (e.g. City Center)" />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn-ghost" onClick={() => moveStop(index, 'up')} disabled={index === 0} style={{ padding: '8px', opacity: index === 0 ? 0.3 : 1, color: 'var(--text-secondary)' }}>
                  <ArrowUp size={18} />
                </button>
                <button type="button" className="btn-ghost" onClick={() => moveStop(index, 'down')} disabled={index === stops.length - 1} style={{ padding: '8px', opacity: index === stops.length - 1 ? 0.3 : 1, color: 'var(--text-secondary)' }}>
                  <ArrowDown size={18} />
                </button>
                <button type="button" className="btn-ghost" onClick={() => removeStop(index)} disabled={stops.length <= 2} style={{ padding: '8px', color: 'var(--error)', opacity: stops.length <= 2 ? 0.3 : 1 }}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Route Settings */}
      {isAdvancedMode && (
        <div className="premium-card" style={{ padding: '24px', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            5. Route Settings
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            <div>
              <label className="form-label">Overall Maximum Students Capacity</label>
              <input type="number" name="max_students" className="input-field" value={formData.max_students} onChange={handleChange} placeholder="e.g. 40" />
            </div>
            <div>
              <label className="form-label">Emergency Contact Number</label>
              <input type="text" name="emergency_contact_number" className="input-field" value={formData.emergency_contact_number} onChange={handleChange} placeholder="Contact during emergencies" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center', paddingTop: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input type="checkbox" name="enable_parent_notifications" checked={formData.enable_parent_notifications} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                <span style={{ fontSize: '15px', color: 'var(--text-primary)' }}>Enable Live Notifications for Parents</span>
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <input type="checkbox" name="enable_student_attendance" checked={formData.enable_student_attendance} onChange={handleChange} style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }} />
                <span style={{ fontSize: '15px', color: 'var(--text-primary)' }}>Enable Boarding/Alighting Attendance</span>
              </label>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Route Notes</label>
              <textarea name="route_notes" className="input-field" style={{ minHeight: '80px', resize: 'vertical' }} value={formData.route_notes} onChange={handleChange} placeholder="Add any special instructions or notes for the driver..." />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AddRoutePage;
