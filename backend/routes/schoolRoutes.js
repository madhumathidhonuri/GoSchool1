const express = require('express');
const SchoolController = require('../controllers/schoolController');
const { authenticate } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Ensure uploads/schools directory exists
const uploadDir = path.join(__dirname, '../uploads/schools');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
});

router.use(authenticate);

// Logo Upload Route
router.post('/upload-logo', upload.single('logo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }
  const fileUrl = `/uploads/schools/${req.file.filename}`;
  res.status(200).json({ success: true, fileUrl });
});

router.get('/', SchoolController.getAllSchools);
router.get('/summary', SchoolController.getDashboardSummary);
router.get('/:id', SchoolController.getSchoolById);
router.post('/', authorize('superadmin', 'dealer'), SchoolController.createSchool);
router.put('/:id', authorize('superadmin', 'dealer'), SchoolController.updateSchool);
router.delete('/:id', authorize('superadmin'), SchoolController.deleteSchool);

module.exports = router;
