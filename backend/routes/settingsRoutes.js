const express = require('express');
const SettingsController = require('../controllers/settingsController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);

// Settings routes - Accessible by superadmin and school_admin/principal
router.get('/', authorize(['superadmin', 'school_admin', 'principal', 'fleet_manager']), SettingsController.getSettings);
router.put('/', authorize(['superadmin', 'school_admin', 'principal']), SettingsController.updateSettings);

module.exports = router;
