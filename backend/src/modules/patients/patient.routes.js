const express = require('express');
const { getPatients, getPatient, createPatient, updatePatient, getRecoveryProgress, addRecoveryProgress } = require('./patient.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.use(protect);

router.post('/upload-document', upload.single('document'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.status(200).json({ success: true, url: fileUrl });
});

router.route('/')
  .get(authorize('patient.read'), enforceTenant, getPatients)
  .post(authorize('patient.create'), enforceTenant, createPatient);

router.route('/:id')
  .get(authorize('patient.read'), getPatient)
  .put(authorize('patient.update'), updatePatient);

router.route('/:id/progress')
  .get(authorize('patient.read'), getRecoveryProgress)
  .post(authorize('progress.write'), enforceTenant, addRecoveryProgress);

module.exports = router;
