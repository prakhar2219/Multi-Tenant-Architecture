const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/error.middleware');

// Route imports
const authRoutes = require('./modules/auth/auth.routes');
const clinicRoutes = require('./modules/clinics/clinic.routes');
const userRoutes = require('./modules/users/user.routes');
const patientRoutes = require('./modules/patients/patient.routes');
const appointmentRoutes = require('./modules/appointments/appointment.routes');
const exerciseRoutes = require('./modules/exercises/exercise.routes');
const paymentRoutes = require('./modules/payments/payment.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');
const prescriptionRoutes = require('./modules/prescriptions/prescription.routes');
const visitRoutes = require('./modules/visits/visit.routes');
const sessionRoutes = require('./modules/sessions/session.routes');
const superadminRoutes = require('./modules/superadmin/superadmin.routes');
const availabilityRoutes = require('./modules/availability/availability.routes');
const therapistAppointmentRoutes = require('./modules/appointments/therapistAppointment.routes');
const followUpRoutes = require('./modules/followups/followup.routes');
const therapistRoutes = require('./modules/users/therapist.routes');
const receptionistRoutes = require('./modules/users/receptionist.routes');
const serviceRoutes = require('./modules/services/service.routes');
const leaveRoutes = require('./modules/leaves/leave.routes');

// Initialize app
const app = express();

// Middlewares
const path = require('path');
app.use(cors());

// Custom request logger
app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.url} - Body:`, JSON.stringify(req.body));
  next();
});

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
const uploadStaticDir = process.env.VERCEL
  ? '/tmp'
  : path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadStaticDir));

// Mount routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/clinics', clinicRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/therapists', therapistRoutes);
app.use('/api/v1/receptionists', receptionistRoutes);
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/exercises', exerciseRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/prescriptions', prescriptionRoutes);
app.use('/api/v1/visits', visitRoutes);
app.use('/api/v1/sessions', sessionRoutes);
app.use('/api/v1/superadmin', superadminRoutes);
app.use('/api/v1/therapist/availability', availabilityRoutes);
app.use('/api/v1/availability', availabilityRoutes);
app.use('/api/v1/therapist/appointments', therapistAppointmentRoutes);
app.use('/api/v1/followups', followUpRoutes);
app.use('/api/v1/services', serviceRoutes);
app.use('/api/v1/leaves', leaveRoutes);

// Test endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Multi-Tenant Healthcare API system' });
});

// Centralized error handler
app.use(errorHandler);

module.exports = app;
