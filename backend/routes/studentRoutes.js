const express = require('express');
const StudentController = require('../controllers/studentController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const router = express.Router();

router.use(authenticate);

// Students
router.get('/students', StudentController.getAllStudents);
router.get('/students/:id', StudentController.getStudentById);
router.post('/students', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.createStudent);
router.put('/students/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.updateStudent);
router.delete('/students/:id', authorize('superadmin', 'school_admin', 'principal'), StudentController.deleteStudent);

// Parents & Absence / History / Features
router.get('/parent-children', StudentController.getParentChildren);
router.get('/parents/children', StudentController.getParentChildren);
router.get('/children', StudentController.getParentChildren);
router.post('/absence', StudentController.markStudentAbsence);
router.get('/student-history/:studentId', StudentController.getStudentHistory);
router.post('/stop-change-request', StudentController.submitStopChangeRequest);
router.get('/stop-change-requests', StudentController.getAllStopChangeRequests);
router.put('/stop-change-requests/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.updateStopChangeRequestStatus);
router.get('/transport-fees/:studentId', StudentController.getStudentTransportFees);
router.post('/rfid-scan', StudentController.recordRfidBoarding);
router.get('/parents', StudentController.getAllParents);
router.post('/parents', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.createParent);
router.get('/parents/:id', StudentController.getParentById);
router.put('/parents/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.updateParent);
router.delete('/parents/:id', authorize('superadmin', 'school_admin', 'principal'), StudentController.deleteParent);

// Parent Portal specific routes
router.get('/parent-profile', StudentController.getParentProfile);
router.put('/parent-profile', StudentController.updateParentProfile);
router.get('/parent-notifications', StudentController.getParentNotifications);
// Parent Complaints
router.get('/parent-complaints', StudentController.getMyComplaints);
router.post('/parent-complaints', StudentController.submitComplaint);
router.get('/admin/parent-complaints', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.getAdminComplaints);
router.put('/admin/parent-complaints/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.updateComplaintStatus);

module.exports = router;
