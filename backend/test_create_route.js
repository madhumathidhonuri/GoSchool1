const controller = require('./controllers/routeStopController');

const req = {
  body: {
    name: 'Test',
    route_code: '101',
    school_id: 'a718b9cb-21bd-421f-827b-23b9d880479b',
    route_type: 'Both',
    status: 'Active',
    max_students: '',
    emergency_contact_number: '',
    route_notes: '',
    distance: '',
    estimated_time: '',
    bus_allocations: [
      { vehicle_id: '', driver_id: '', attendant_id: '', backup_bus_id: '', start_time: '', end_time: '' }
    ]
  },
  user: {
    role: 'superadmin',
    orgId: 'a718b9cb-21bd-421f-827b-23b9d880479b'
  }
};

const res = {
  status: function(code) {
    this.statusCode = code;
    return this;
  },
  json: function(data) {
    console.log('SUCCESS:', data);
  }
};

const next = function(err) {
  console.error('NEXT ERROR:', err);
};

controller.createRoute(req, res, next).then(() => console.log('Done'));
