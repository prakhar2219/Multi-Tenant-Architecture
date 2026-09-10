const app = require('./app');
const connectDB = require('./config/db');
const config = require('./config/env');

// Connect to MongoDB Database (Atlas / Local)
connectDB();

// Start server
let server;
if (!process.env.VERCEL) {
  const PORT = config.port;
  server = app.listen(PORT, '0.0.0.0', () => {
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
