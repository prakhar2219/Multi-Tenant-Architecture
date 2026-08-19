const connectDB = require('../src/config/db');
const app = require('../src/app');

// Connect to Database
connectDB();

module.exports = app;
