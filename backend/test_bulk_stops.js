const controller = require('./controllers/routeStopController');

const req = {
  params: {
    route_id: '60cee39a-68b9-4f1c-9c19-98675474471a'
  },
  body: {
    stops: [
      {
        name: 'Test Stop',
        latitude: '',
        longitude: '',
        morning_arrival_time: '',
        morning_departure_time: '',
        evening_arrival_time: '',
        evening_departure_time: '',
        pickup_drop: 'Both',
        stop_order: 1
      }
    ]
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

controller.bulkUpdateStops(req, res, next).then(() => console.log('Done'));
