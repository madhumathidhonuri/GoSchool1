const express = require('express');
const DriverController = require('../controllers/driverController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);

// Drivers
router.get('/drivers', DriverController.getAllDrivers);
router.post('/drivers', authorize('superadmin', 'dealer', 'school_admin', 'principal'), DriverController.createDriver);
router.put('/drivers/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), DriverController.updateDriver);
router.delete('/drivers/:id', authorize('superadmin', 'school_admin', 'principal'), DriverController.deleteDriver);

// Attendants
router.get('/attendants', DriverController.getAllAttendants);
router.post('/attendants', authorize('superadmin', 'dealer', 'school_admin', 'principal'), DriverController.createAttendant);
router.put('/attendants/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), DriverController.updateAttendant);
router.delete('/attendants/:id', authorize('superadmin', 'school_admin', 'principal'), DriverController.deleteAttendant);

module.exports = router;
