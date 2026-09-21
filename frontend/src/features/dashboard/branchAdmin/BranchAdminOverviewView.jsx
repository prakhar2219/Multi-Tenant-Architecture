import React, { useState } from 'react';
import './BranchAdminDashboard.css';

export default function BranchAdminOverviewView({
  user,
  caKPIs,
  appointments = [],
  patients = [],
  payments = [],
  staff = [],
  appointmentRequests = [],
  setCurrentView
}) {
  const [chartPeriod, setChartPeriod] = useState('This Week');
  const [servicePeriod, setServicePeriod] = useState('This Month');

  // Greeting based on time of day
  const hour = new Date().getHours();
  let greetingTime = 'Good morning';
  let greetingEmoji = '☀️';
  if (hour >= 12 && hour < 17) {
    greetingTime = 'Good afternoon';
    greetingEmoji = '🌤️';
  } else if (hour >= 17) {
    greetingTime = 'Good evening';
    greetingEmoji = '🌙';
  }

  const adminDisplayName = user?.name ? user.name : 'Branch Admin';

  // Date formatting
  const todayDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // KPI Metrics Data
  const totalPatients = caKPIs?.patientsCount || (patients.length > 0 ? patients.length : 1248);
  const therapistsList = staff.filter(s => s.role === 'THERAPIST');
  const totalTherapists = therapistsList.length > 0 ? therapistsList.length : 12;
  const receptionistsList = staff.filter(s => s.role === 'RECEPTIONIST');
  const totalReceptionists = receptionistsList.length > 0 ? receptionistsList.length : 4;
  const todaysApptsCount = caKPIs?.apptsToday || (appointments.length > 0 ? appointments.length : 28);
  const completedSessionsCount = 18;
  const pendingRequestsCount = appointmentRequests.length > 0 ? appointmentRequests.length : 6;
  const todayRevenue = 24500;
  const pendingPaymentsCount = caKPIs?.pendingPaymentsCount || 8;

  // Stacked Bar Chart Data (Mon 22 - Sun 28)
  const barChartData = [
    { day: 'Mon 22', completed: 10, scheduled: 10, cancelled: 3 },
    { day: 'Tue 23', completed: 12, scheduled: 13, cancelled: 4 },
    { day: 'Wed 24', completed: 12, scheduled: 13, cancelled: 3 },
    { day: 'Thu 25', completed: 16, scheduled: 15, cancelled: 5 },
    { day: 'Fri 26', completed: 11, scheduled: 9,  cancelled: 3 },
    { day: 'Sat 27', completed: 16, scheduled: 12, cancelled: 4 },
    { day: 'Sun 28', completed: 6,  scheduled: 9,  cancelled: 2 }
  ];
  const yMax = 40;

  // Services Breakdown Data
  const servicesList = [
    { name: 'Physiotherapy', count: 32, pct: '26%', color: '#38BDF8' },
    { name: 'Occupational Therapy', count: 24, pct: '19%', color: '#3B82F6' },
    { name: 'Speech Therapy', count: 20, pct: '16%', color: '#F59E0B' },
    { name: 'Initial Consultation', count: 18, pct: '15%', color: '#CBD5E1' },
    { name: 'Follow-up Session', count: 16, pct: '13%', color: '#A855F7' },
    { name: 'Assessment', count: 14, pct: '11%', color: '#C084FC' }
  ];

  // Today's Schedule Items
  const scheduleItems = [
    {
      id: 'sch-1',
      startTime: '09:00 AM',
      endTime: '10:00 AM',
      patient: 'Rahul Sharma',
      service: 'Physiotherapy',
      doctor: 'Dr. Priya Mehta',
      status: 'Completed',
      statusClass: 'ba-status-completed',
      accentColor: '#10B981'
    },
    {
      id: 'sch-2',
      startTime: '10:30 AM',
      endTime: '11:30 AM',
      patient: 'Ananya Gupta',
      service: 'Follow-up Session',
      doctor: 'Dr. Amit Verma',
      status: 'In Progress',
      statusClass: 'ba-status-inprogress',
      accentColor: '#3B82F6'
    },
    {
      id: 'sch-3',
      startTime: '12:00 PM',
      endTime: '01:00 PM',
      patient: 'Aman Singh',
      service: 'Consultation',
      doctor: 'Dr. Neha Kapoor',
      status: 'Scheduled',
      statusClass: 'ba-status-scheduled',
      accentColor: '#94A3B8'
    },
    {
      id: 'sch-4',
      startTime: '02:00 PM',
      endTime: '03:00 PM',
      patient: 'Sneha Kapoor',
      service: 'Therapy Session',
      doctor: 'Dr. Priya Mehta',
      status: 'Scheduled',
      statusClass: 'ba-status-scheduled',
      accentColor: '#A855F7'
    },
    {
      id: 'sch-5',
      startTime: '04:00 PM',
      endTime: '05:00 PM',
      patient: 'Vivek Joshi',
      service: 'Assessment',
      doctor: 'Dr. Amit Verma',
      status: 'Scheduled',
      statusClass: 'ba-status-scheduled',
      accentColor: '#F97316'
    }
  ];

  // Recent Patients
  const recentPatients = [
    { id: '1', initials: 'KR', name: 'Kavya Reddy', phone: '+91 87654 32100', date: 'Sep 25, 2026', bg: '#FCE7F3', color: '#DB2777' },
    { id: '2', initials: 'AM', name: 'Arjun Mehta', phone: '+91 76543 21987', date: 'Sep 24, 2026', bg: '#EDE9FE', color: '#7C3AED' },
    { id: '3', initials: 'PP', name: 'Pooja Patel', phone: '+91 32109 87654', date: 'Sep 24, 2026', bg: '#FCE7F3', color: '#EC4899' },
    { id: '4', initials: 'NK', name: 'Neeraj Kumar', phone: '+91 65432 10987', date: 'Sep 23, 2026', bg: '#D1FAE5', color: '#059669' },
    { id: '5', initials: 'RS', name: 'Riya Singh', phone: '+91 54321 09876', date: 'Sep 23, 2026', bg: '#FFE4E6', color: '#E11D48' }
  ];

  // Recent Payments
  const recentPayments = [
    { id: '1', initials: 'RS', name: 'Rahul Sharma', amount: '₹1,000', method: 'Online', date: 'Sep 25, 10:12 AM', bg: '#FFE4E6', color: '#E11D48' },
    { id: '2', initials: 'AG', name: 'Ananya Gupta', amount: '₹800', method: 'Cash', date: 'Sep 25, 11:05 AM', bg: '#EDE9FE', color: '#7C3AED' },
    { id: '3', initials: 'AS', name: 'Aman Singh', amount: '₹1,500', method: 'Online', date: 'Sep 25, 12:28 PM', bg: '#FEF3C7', color: '#D97706' },
    { id: '4', initials: 'NV', name: 'Neha Verma', amount: '₹1,000', method: 'Cash', date: 'Sep 24, 04:15 PM', bg: '#CCFBF1', color: '#0D9488' },
    { id: '5', initials: 'SK', name: 'Sneha Kapoor', amount: '₹800', method: 'Online', date: 'Sep 24, 02:40 PM', bg: '#E0F2FE', color: '#0284C7' }
  ];

  return (
    <div className="ba-dashboard-page">
      {/* 1. Header (Greeting + Live Date) */}
      <div className="ba-header-row">
        <div className="ba-header-left">
          <h1 className="ba-title-text">{greetingTime}, {adminDisplayName} {greetingEmoji}</h1>
          <p className="ba-subtitle-text">Here's what's happening at your clinic today.</p>
        </div>
        <div className="ba-header-right">
          <div className="ba-date-bold">{todayDateFormatted}</div>
          <div className="ba-date-sub">Have a productive day!</div>
        </div>
      </div>

      {/* 2. Main Top Layout: Left (KPIs + 2 Charts), Right (Today's Schedule) */}
      <div className="ba-main-top-layout">
        <div className="ba-left-column-group">
          {/* 8 KPI Cards (2 Rows of 4) */}
          <div className="ba-kpi-grid-4">
            {/* 1. Total Patients */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ca-patients')}>
              <div className="ba-kpi-icon-box" style={{ background: '#E6FFFA', color: '#0D9488' }}>👥</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Total Patients</span>
                <span className="ba-kpi-num">{totalPatients.toLocaleString()}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-green">↑ 12%</span>
                  <span className="ba-trend-sub">vs last month</span>
                </div>
              </div>
            </div>

            {/* 2. Total Therapists */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-therapists')}>
              <div className="ba-kpi-icon-box" style={{ background: '#EFF6FF', color: '#3B82F6' }}>👤</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Total Therapists</span>
                <span className="ba-kpi-num">{totalTherapists}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-green">↑ 9%</span>
                  <span className="ba-trend-sub">vs last month</span>
                </div>
              </div>
            </div>

            {/* 3. Total Receptionists */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-receptionists')}>
              <div className="ba-kpi-icon-box" style={{ background: '#F5F3FF', color: '#8B5CF6' }}>👥</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Total Receptionists</span>
                <span className="ba-kpi-num">{totalReceptionists}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-gray">— 0%</span>
                  <span className="ba-trend-sub">vs last month</span>
                </div>
              </div>
            </div>

            {/* 4. Today's Appointments */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-appointments-today')}>
              <div className="ba-kpi-icon-box" style={{ background: '#F0F9FF', color: '#0284C7' }}>📅</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Today's Appointments</span>
                <span className="ba-kpi-num">{todaysApptsCount}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-green">↑ 27%</span>
                  <span className="ba-trend-sub">vs yesterday</span>
                </div>
              </div>
            </div>

            {/* 5. Completed Sessions */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-appointments-schedule')}>
              <div className="ba-kpi-icon-box" style={{ background: '#ECFDF5', color: '#10B981' }}>✓</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Completed Sessions</span>
                <span className="ba-kpi-num">{completedSessionsCount}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-green">↑ 20%</span>
                  <span className="ba-trend-sub">vs yesterday</span>
                </div>
              </div>
            </div>

            {/* 6. Pending Requests */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-appointments-requests')}>
              <div className="ba-kpi-icon-box" style={{ background: '#FFF7ED', color: '#F97316' }}>⏱</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Pending Requests</span>
                <span className="ba-kpi-num">{pendingRequestsCount}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-red">↓ 14%</span>
                  <span className="ba-trend-sub">vs yesterday</span>
                </div>
              </div>
            </div>

            {/* 7. Today's Revenue */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-payments')}>
              <div className="ba-kpi-icon-box" style={{ background: '#F0FDF4', color: '#16A34A' }}>₹</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Today's Revenue</span>
                <span className="ba-kpi-num">₹ {todayRevenue.toLocaleString()}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-green">↑ 18%</span>
                  <span className="ba-trend-sub">vs yesterday</span>
                </div>
              </div>
            </div>

            {/* 8. Pending Payments */}
            <div className="ba-kpi-card-v2" onClick={() => setCurrentView('ba-payments-pending')}>
              <div className="ba-kpi-icon-box" style={{ background: '#FEF2F2', color: '#EF4444' }}>💳</div>
              <div className="ba-kpi-details">
                <span className="ba-kpi-title">Pending Payments</span>
                <span className="ba-kpi-num">{pendingPaymentsCount}</span>
                <div className="ba-kpi-trend">
                  <span className="ba-trend-red">↓ 33%</span>
                  <span className="ba-trend-sub">vs yesterday</span>
                </div>
              </div>
            </div>
          </div>

          {/* 2 Middle Charts: Appointments Overview + Appointments by Service */}
          <div className="ba-charts-pair">
            {/* Chart 1: Appointments Overview */}
            <div className="ba-panel-card">
              <div className="ba-panel-head">
                <h3 className="ba-panel-title">Appointments Overview</h3>
                <select
                  className="ba-select-pill"
                  value={chartPeriod}
                  onChange={(e) => setChartPeriod(e.target.value)}
                >
                  <option value="This Week">This Week ⌄</option>
                  <option value="This Month">This Month ⌄</option>
                  <option value="This Year">This Year ⌄</option>
                </select>
              </div>

              <div className="ba-bar-chart-container">
                <div className="ba-chart-top-legend">
                  <div className="ba-legend-entry">
                    <span className="ba-legend-dot" style={{ background: '#34D399' }}></span>
                    <span>Completed</span>
                  </div>
                  <div className="ba-legend-entry">
                    <span className="ba-legend-dot" style={{ background: '#60A5FA' }}></span>
                    <span>Scheduled</span>
                  </div>
                  <div className="ba-legend-entry">
                    <span className="ba-legend-dot" style={{ background: '#FDA4AF' }}></span>
                    <span>Cancelled</span>
                  </div>
                </div>

                <div className="ba-bar-canvas">
                  <div className="ba-y-axis-labels">
                    <span>40</span>
                    <span>30</span>
                    <span>20</span>
                    <span>10</span>
                    <span>0</span>
                  </div>

                  <div className="ba-bars-area">
                    {barChartData.map((b) => {
                      const total = b.completed + b.scheduled + b.cancelled;
                      const pillarHeightPct = (total / yMax) * 100;
                      const compPct = (b.completed / total) * 100;
                      const schedPct = (b.scheduled / total) * 100;
                      const cancPct = (b.cancelled / total) * 100;
                      return (
                        <div key={b.day} className="ba-bar-column">
                          <div className="ba-bar-outer-holder">
                            <div className="ba-stacked-pillar" style={{ height: `${pillarHeightPct}%`, minHeight: '8px' }}>
                              <div className="ba-pillar-seg" style={{ flex: b.cancelled, background: '#FDA4AF' }}></div>
                              <div className="ba-pillar-seg" style={{ flex: b.scheduled, background: '#60A5FA' }}></div>
                              <div className="ba-pillar-seg" style={{ flex: b.completed, background: '#34D399' }}></div>
                            </div>
                          </div>
                          <span className="ba-x-day-label">{b.day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Chart 2: Appointments by Service */}
            <div className="ba-panel-card">
              <div className="ba-panel-head">
                <h3 className="ba-panel-title">Appointments by Service</h3>
                <select
                  className="ba-select-pill"
                  value={servicePeriod}
                  onChange={(e) => setServicePeriod(e.target.value)}
                >
                  <option value="This Month">This Month ⌄</option>
                  <option value="This Week">This Week ⌄</option>
                  <option value="This Year">This Year ⌄</option>
                </select>
              </div>

              <div className="ba-donut-layout">
                <div className="ba-donut-graphic-box">
                  <svg width="114" height="114" viewBox="0 0 42 42">
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#F1F5F9" strokeWidth="5.5"></circle>
                    {/* Physiotherapy 26% */}
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#38BDF8" strokeWidth="5.5"
                      strokeDasharray="26 74" strokeDashoffset="25"></circle>
                    {/* Occupational Therapy 19% */}
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#3B82F6" strokeWidth="5.5"
                      strokeDasharray="19 81" strokeDashoffset="99"></circle>
                    {/* Speech Therapy 16% */}
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#F59E0B" strokeWidth="5.5"
                      strokeDasharray="16 84" strokeDashoffset="80"></circle>
                    {/* Initial Consultation 15% */}
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#CBD5E1" strokeWidth="5.5"
                      strokeDasharray="15 85" strokeDashoffset="64"></circle>
                    {/* Follow-up Session 13% */}
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#A855F7" strokeWidth="5.5"
                      strokeDasharray="13 87" strokeDashoffset="49"></circle>
                    {/* Assessment 11% */}
                    <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#C084FC" strokeWidth="5.5"
                      strokeDasharray="11 89" strokeDashoffset="36"></circle>
                  </svg>
                  <div className="ba-donut-inner-text">
                    <div className="ba-donut-big-val">124</div>
                    <div className="ba-donut-sub-text">Total</div>
                  </div>
                </div>

                <div className="ba-breakdown-list">
                  {servicesList.map(s => (
                    <div key={s.name} className="ba-breakdown-item">
                      <div className="ba-item-name-group">
                        <span className="ba-item-dot" style={{ background: s.color }}></span>
                        <span>{s.name}</span>
                      </div>
                      <div className="ba-item-val-group">
                        <span>{s.count} ({s.pct})</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Today's Schedule (Tall vertical card) */}
        <div className="ba-panel-card ba-schedule-tall-panel">
          <div className="ba-panel-head">
            <h3 className="ba-panel-title">Today's Schedule</h3>
            <button className="ba-panel-action" onClick={() => setCurrentView('ba-appointments-schedule')}>
              View All
            </button>
          </div>

          <div className="ba-schedule-items-scroll">
            {scheduleItems.map((item) => (
              <div key={item.id} className="ba-schedule-card-row">
                <div className="ba-accent-left-strip" style={{ background: item.accentColor }}></div>
                <div className="ba-sch-time-col">
                  <span>{item.startTime}</span>
                  <span>{item.endTime}</span>
                </div>
                <div className="ba-sch-patient-col">
                  <span className="ba-sch-name">{item.patient}</span>
                  <span className="ba-sch-details">{item.service}</span>
                  <span className="ba-sch-doc">{item.doctor}</span>
                </div>
                <span className={`ba-status-tag ${item.statusClass}`}>{item.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Bottom Section: 3 Columns (Recent Patients, Recent Payments, Pending Actions) */}
      <div className="ba-bottom-three-cols">
        {/* Card 1: Recent Patients */}
        <div className="ba-panel-card">
          <div className="ba-panel-head">
            <h3 className="ba-panel-title">Recent Patients</h3>
            <button className="ba-panel-action" onClick={() => setCurrentView('ca-patients')}>
              View All
            </button>
          </div>

          <table className="ba-table-clean">
            <thead>
              <tr>
                <th style={{ width: '20px' }}>#</th>
                <th>Patient</th>
                <th>Phone</th>
                <th>Registration Date</th>
              </tr>
            </thead>
            <tbody>
              {recentPatients.map((p, idx) => (
                <tr key={p.id}>
                  <td style={{ color: '#94a3b8' }}>{idx + 1}</td>
                  <td>
                    <div className="ba-avatar-inline">
                      <div className="ba-avatar-pill" style={{ background: p.bg, color: p.color }}>
                        {p.initials}
                      </div>
                      <span className="ba-patient-name-txt">{p.name}</span>
                    </div>
                  </td>
                  <td style={{ color: '#64748b' }}>{p.phone}</td>
                  <td style={{ color: '#64748b' }}>{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Card 2: Recent Payments */}
        <div className="ba-panel-card">
          <div className="ba-panel-head">
            <h3 className="ba-panel-title">Recent Payments</h3>
            <button className="ba-panel-action" onClick={() => setCurrentView('ba-payments')}>
              View All
            </button>
          </div>

          <table className="ba-table-clean">
            <thead>
              <tr>
                <th style={{ width: '20px' }}>#</th>
                <th>Patient</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentPayments.map((pay, idx) => (
                <tr key={pay.id}>
                  <td style={{ color: '#94a3b8' }}>{idx + 1}</td>
                  <td>
                    <div className="ba-avatar-inline">
                      <div className="ba-avatar-pill" style={{ background: pay.bg, color: pay.color }}>
                        {pay.initials}
                      </div>
                      <span className="ba-patient-name-txt">{pay.name}</span>
                    </div>
                  </td>
                  <td style={{ color: '#0f172a', fontWeight: '600' }}>{pay.amount}</td>
                  <td style={{ color: '#475569' }}>{pay.method}</td>
                  <td style={{ color: '#64748b', fontSize: '0.725rem' }}>{pay.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Card 3: Pending Actions */}
        <div className="ba-panel-card">
          <div className="ba-panel-head">
            <h3 className="ba-panel-title">Pending Actions</h3>
            <button className="ba-panel-action" onClick={() => setCurrentView('ba-appointments-requests')}>
              View All
            </button>
          </div>

          <div className="ba-actions-group">
            <div className="ba-action-row-item" onClick={() => setCurrentView('ba-appointments-requests')}>
              <div className="ba-action-row-left">
                <div className="ba-action-icon-square" style={{ background: '#FFF1F2', color: '#E11D48' }}>📅</div>
                <div>
                  <div className="ba-action-text-bold">6 appointment requests</div>
                  <div className="ba-action-text-desc">Need your approval</div>
                </div>
              </div>
            </div>

            <div className="ba-action-row-item" onClick={() => setCurrentView('ba-payments-pending')}>
              <div className="ba-action-row-left">
                <div className="ba-action-icon-square" style={{ background: '#ECFDF5', color: '#059669' }}>💳</div>
                <div>
                  <div className="ba-action-text-bold">8 pending payments</div>
                  <div className="ba-action-text-desc">Follow up with patients</div>
                </div>
              </div>
            </div>

            <div className="ba-action-row-item" onClick={() => setCurrentView('ba-appointments-today')}>
              <div className="ba-action-row-left">
                <div className="ba-action-icon-square" style={{ background: '#FFFBEB', color: '#D97706' }}>⏱</div>
                <div>
                  <div className="ba-action-text-bold">4 overdue follow-ups</div>
                  <div className="ba-action-text-desc">Contact patients</div>
                </div>
              </div>
            </div>

            <div className="ba-action-row-item" onClick={() => setCurrentView('ba-leaves-approvals')}>
              <div className="ba-action-row-left">
                <div className="ba-action-icon-square" style={{ background: '#F5F3FF', color: '#7C3AED' }}>✈️</div>
                <div>
                  <div className="ba-action-text-bold">2 leave requests</div>
                  <div className="ba-action-text-desc">Review staff leave applications</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
