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

// Parents & Absence / History
router.get('/parent-children', StudentController.getParentChildren);
router.get('/parents/children', StudentController.getParentChildren);
router.get('/children', StudentController.getParentChildren);
router.post('/absence', StudentController.markStudentAbsence);
router.get('/student-history/:studentId', StudentController.getStudentHistory);
router.get('/parents', StudentController.getAllParents);
router.post('/parents', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.createParent);
router.get('/parents/:id', StudentController.getParentById);
router.put('/parents/:id', authorize('superadmin', 'dealer', 'school_admin', 'principal'), StudentController.updateParent);
router.delete('/parents/:id', authorize('superadmin', 'school_admin', 'principal'), StudentController.deleteParent);

module.exports = router;
