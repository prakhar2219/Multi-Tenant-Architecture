const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const config = require('./config/config');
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
const superadminRoutes = require('./modules/superadmin/superadmin.routes');

// Initialize app
const app = express();

// Connect to Database
connectDB();

// Middlewares
const path = require('path');
app.use(cors());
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
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/appointments', appointmentRoutes);
app.use('/api/v1/exercises', exerciseRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/prescriptions', prescriptionRoutes);
app.use('/api/v1/visits', visitRoutes);
app.use('/api/v1/superadmin', superadminRoutes);

// Test endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Multi-Tenant Healthcare API system' });
});

// Centralized error handler
app.use(errorHandler);

// Start server
let server;
if (!process.env.VERCEL) {
  const PORT = config.port;
  server = app.listen(PORT, () => {
    console.log(`Server running in ${config.env} mode on port ${PORT}`);
  });
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

module.exports = app;
