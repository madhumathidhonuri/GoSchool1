// ============================================================
// AUDIT ROUTES — FuelTracks
// Read-only audit log endpoints
// ============================================================

const express = require('express');
const AuditController = require('../controllers/auditController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

// All audit routes require authentication and authorized roles
router.use(authenticate);
router.use(authorize('superadmin', 'dealer', 'school_admin', 'principal'));

// GET /api/audit/stats — summary counts for dashboard cards
router.get('/stats', AuditController.getStats);

// GET /api/audit — paginated list with filters
router.get('/', AuditController.getLogs);

// GET /api/audit/archived - query archived logs
router.get('/archived', AuditController.getArchivedLogs);

// POST /api/audit/archive - trigger manual archive
router.post('/archive', AuditController.archiveLogs);

// GET /api/audit/:id — single entry detail
router.get('/:id', AuditController.getLogById);

module.exports = router;
