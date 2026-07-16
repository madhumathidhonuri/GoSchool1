const express = require('express');
const RouteStopController = require('../controllers/routeStopController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);

// Routes
router.get('/routes', RouteStopController.getAllRoutes);
router.post('/routes', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.createRoute);
router.put('/routes/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.updateRoute);
router.delete('/routes/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.deleteRoute);

// Stops
router.get('/stops', RouteStopController.getAllStops);
router.post('/stops', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.createStop);
router.put('/routes/:route_id/stops/bulk', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.bulkUpdateStops);
router.put('/stops/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.updateStop);
router.delete('/stops/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.deleteStop);
router.post('/stops/:id/students', authorize('superadmin', 'dealer', 'school_admin', 'principal'), RouteStopController.assignStudentsToStop);

module.exports = router;
