const http = require('http');

function request(options, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTest() {
  console.log('--- Testing Receptionist End-to-End API Flow ---');

  // 1. Log in as receptionist
  const loginRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/auth/login-staff',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { email: 'receptionist@apex.com', password: 'receptionist123' });

  if (loginRes.status !== 200 || !loginRes.data.token) {
    throw new Error('Login failed: ' + JSON.stringify(loginRes.data));
  }
  const token = loginRes.data.token;
  console.log('✓ 1. Logged in as receptionist successfully');

  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Fetch appointments
  const apptsRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/appointments',
    method: 'GET',
    headers: authHeaders
  });
  console.log(`✓ 2. Fetched ${apptsRes.data.count} appointments`);

  // Find an unpaid appointment to test cash payment & check-in
  const unpaidAppt = apptsRes.data.data.find(a => a.paymentStatus === 'Unpaid');
  if (!unpaidAppt) {
    console.log('No unpaid appointment found, test complete.');
    return;
  }
  console.log(`Found unpaid appointment: ID ${unpaidAppt._id} for patient ${unpaidAppt.patient?.name}`);

  // 3. Collect cash payment
  const payRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/payments/cash',
    method: 'POST',
    headers: authHeaders
  }, {
    appointmentId: unpaidAppt._id,
    amount: 1000
  });

  if (payRes.status !== 200 || !payRes.data.success) {
    throw new Error('Cash payment failed: ' + JSON.stringify(payRes.data));
  }
  console.log(`✓ 3. Recorded cash payment: Invoice ${payRes.data.data?.invoiceNumber} - status: ${payRes.data.appointment?.paymentStatus}`);

  // 4. Check-in the appointment
  const checkInRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: `/api/v1/appointments/${unpaidAppt._id}/check-in?force=true`,
    method: 'POST',
    headers: authHeaders
  });

  if (checkInRes.status !== 200 || !checkInRes.data.success) {
    throw new Error('Check-in failed: ' + JSON.stringify(checkInRes.data));
  }
  console.log(`✓ 4. Check-in verified: Status is now "${checkInRes.data.data.status}", checkInStatus: "${checkInRes.data.data.checkInStatus}"`);

  // 5. Check appointment requests
  const reqsRes = await request({
    hostname: 'localhost',
    port: 5000,
    path: '/api/v1/appointments/requests',
    method: 'GET',
    headers: authHeaders
  });
  console.log(`✓ 5. Fetched ${reqsRes.data.data ? reqsRes.data.data.length : 0} pending appointment requests`);

  console.log('\nAll End-to-End API verification checks passed successfully!');
}

runTest().catch(err => {
  console.error('Test error:', err.message);
  process.exit(1);
});
