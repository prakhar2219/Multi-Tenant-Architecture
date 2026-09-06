const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function updateShreyaToPrakhar() {
  try {
    await mongoose.connect('mongodb://localhost:27017/multi_tenant_clinic');
    console.log('Connected to MongoDB');

    // 1. Hash password 'prakhar123'
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('prakhar123', salt);

    // 2. Update Patient record
    const patientResult = await mongoose.connection.db.collection('patients').updateMany(
      { email: { $regex: /^shreya@apex\.com$/i } },
      {
        $set: {
          name: 'Prakhar',
          email: 'prakhar@apex.com',
          password: hashedPassword
        }
      }
    );
    console.log(`Updated patients: ${patientResult.matchedCount} matched, ${patientResult.modifiedCount} modified`);

    // Also check if any patient has name 'shreya' or 'Ram' with email prakhar
    const patientByName = await mongoose.connection.db.collection('patients').updateMany(
      { name: { $regex: /^shreya$/i } },
      {
        $set: {
          name: 'Prakhar',
          email: 'prakhar@apex.com',
          password: hashedPassword
        }
      }
    );
    console.log(`Updated patients by name: ${patientByName.modifiedCount} modified`);

    // 3. Update Notifications
    const notifs = await mongoose.connection.db.collection('notifications').find({}).toArray();
    let notifUpdatedCount = 0;
    for (const notif of notifs) {
      let changed = false;
      let newMsg = notif.message;
      if (typeof newMsg === 'string' && /shreya/i.test(newMsg)) {
        newMsg = newMsg.replace(/shreya/gi, 'prakhar');
        changed = true;
      }
      if (changed) {
        await mongoose.connection.db.collection('notifications').updateOne(
          { _id: notif._id },
          { $set: { message: newMsg } }
        );
        notifUpdatedCount++;
      }
    }
    console.log(`Updated notifications: ${notifUpdatedCount} modified`);

    // 4. Update any other collections mentioning shreya
    const collections = await mongoose.connection.db.listCollections().toArray();
    for (const col of collections) {
      if (col.name === 'patients' || col.name === 'notifications') continue;
      const docs = await mongoose.connection.db.collection(col.name).find({}).toArray();
      for (const doc of docs) {
        const jsonStr = JSON.stringify(doc);
        if (/shreya/i.test(jsonStr)) {
          console.log(`Found reference in ${col.name}: ${doc._id}`);
          // Replace in any string field
          const updatedDoc = JSON.parse(jsonStr.replace(/shreya@apex\.com/gi, 'prakhar@apex.com').replace(/shreya/gi, 'prakhar'));
          delete updatedDoc._id;
          await mongoose.connection.db.collection(col.name).updateOne(
            { _id: doc._id },
            { $set: updatedDoc }
          );
        }
      }
    }

    console.log('Update complete: Shreya data successfully migrated to Prakhar.');
    await mongoose.connection.close();
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

updateShreyaToPrakhar();
