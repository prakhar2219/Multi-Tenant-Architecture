const mongoose = require('mongoose');

async function printShreya() {
  try {
    await mongoose.connect('mongodb://localhost:27017/multi_tenant_clinic');
    console.log('Connected to MongoDB');

    const Patient = mongoose.model('Patient', new mongoose.Schema({}, { strict: false }));
    const prakhar = await Patient.findOne({ email: 'prakhar@apex.com' });
    console.log('Prakhar database record:');
    console.log(JSON.stringify(prakhar, null, 2));

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

printShreya();
