// ============================================================
// ANNOUNCEMENT ROUTES
// Handles fetching, publishing, and deleting principal announcements
// ============================================================

const express = require('express');
const AnnouncementController = require('../controllers/announcementController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);

router.get('/', AnnouncementController.getAnnouncements);
router.post('/', authorize('superadmin', 'dealer', 'school_admin', 'principal'), AnnouncementController.createAnnouncement);
router.delete('/:id', authorize('superadmin', 'school_admin', 'principal'), AnnouncementController.deleteAnnouncement);

module.exports = router;
