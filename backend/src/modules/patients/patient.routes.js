const express = require('express');
const { getPatients, getPatient, createPatient, updatePatient, getRecoveryProgress, addRecoveryProgress, getActiveTreatmentPlan, createTreatmentPlan, updateTreatmentPlan, endTreatmentPlan } = require('./patient.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authorize } = require('../../middleware/authorization.middleware');
const { enforceTenant } = require('../../middleware/tenant.middleware');

const router = express.Router();

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = process.env.VERCEL
  ? '/tmp'
  : path.join(__dirname, '../../../uploads');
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

const { uploadToCloudinary } = require('../../services/cloudinary.service');

router.use(protect);

router.post('/upload-document', upload.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  try {
    const fileUrl = await uploadToCloudinary(req.file.path);
    fs.unlinkSync(req.file.path);
    res.status(200).json({ success: true, url: fileUrl });
  } catch (error) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ success: false, message: error.message });
  }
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

router.route('/:patientId/treatment-plans/active')
  .get(authorize('patient.read'), getActiveTreatmentPlan);

router.route('/:patientId/treatment-plans')
  .post(authorize('patient.update'), enforceTenant, createTreatmentPlan);

router.route('/:patientId/treatment-plans/:planId')
  .put(authorize('patient.update'), enforceTenant, updateTreatmentPlan);

router.route('/:patientId/treatment-plans/:planId/end')
  .post(authorize('patient.update'), enforceTenant, endTreatmentPlan);

module.exports = router;
