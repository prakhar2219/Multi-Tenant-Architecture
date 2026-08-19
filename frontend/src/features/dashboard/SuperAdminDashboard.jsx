import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function SuperAdminDashboard() {
  const {
    currentView, setCurrentView,
    saKPIs, setSaKPIs,
    saHealth, setSaHealth,
    saRecentActivity, setSaRecentActivity,
    saSystemNotifications, setSaSystemNotifications,
    saBranches, setSaBranches,
    saUsers, setSaUsers,
    saPlans, setSaPlans,
    saInvoices, setSaInvoices,
    saAppointments, setSaAppointments,
    saAnalytics, setSaAnalytics,
    saAuditLogs, setSaAuditLogs,
    saExerciseTemplates, setSaExerciseTemplates,
    saSettings, setSaSettings,
    saSelectedClinic, setSaSelectedClinic,
    saSelectedClinicDetails, setSaSelectedClinicDetails,
    newSaClinicName, setNewSaClinicName,
    newSaClinicCode, setNewSaClinicCode,
    newSaClinicEmail, setNewSaClinicEmail,
    newSaClinicPhone, setNewSaClinicPhone,
    newSaClinicAddress, setNewSaClinicAddress,
    newSaClinicSub, setNewSaClinicSub,
    newSaAdminName, setNewSaAdminName,
    newSaAdminEmail, setNewSaAdminEmail,
    newSaAdminPassword, setNewSaAdminPassword,
    newPlanName, setNewPlanName,
    newPlanPrice, setNewPlanPrice,
    newPlanCycle, setNewPlanCycle,
    newPlanMaxBranches, setNewPlanMaxBranches,
    newPlanMaxStaff, setNewPlanMaxStaff,
    newPlanMaxPatients, setNewPlanMaxPatients,
    newPlanFeatures, setNewPlanFeatures,
    newSaExTitle, setNewSaExTitle,
    newSaExDesc, setNewSaExDesc,
    newSaExVideoUrl, setNewSaExVideoUrl,
    newSaExReps, setNewSaExReps,
    newSaExFreq, setNewSaExFreq,
    newSaExDuration, setNewSaExDuration,
    newSaExDifficulty, setNewSaExDifficulty,
    newSaExInstructions, setNewSaExInstructions,
    newSaExBodyPart, setNewSaExBodyPart,
    newSaExCategory, setNewSaExCategory,
    newSaExEquipment, setNewSaExEquipment,
    newSaExThumbnail, setNewSaExThumbnail,
    newSaExStatus, setNewSaExStatus,
    saSupportEmail, setSaSupportEmail,
    saSupportPhone, setSaSupportPhone,
    saPlatformName, setSaPlatformName,
    saPlatformLogo, setSaPlatformLogo,
    saPasswordMinLength, setSaPasswordMinLength,
    saMaxLoginAttempts, setSaMaxLoginAttempts,
    saSessionDuration, setSaSessionDuration,
    saDefaultApptDuration, setSaDefaultApptDuration,
    saDefaultCancellationPeriod, setSaDefaultCancellationPeriod,
    saApptReminderTiming, setSaApptReminderTiming,
    saExerciseReminderSettings, setSaExerciseReminderSettings,
    handleSaCreateClinic,
    handleSaToggleClinicStatus,
    handleSaUpgradeSubscription,
    handleSaExtendSubscription,
    handleSaCancelSubscription,
    handleSaCollectInvoice,
    handleSaCreatePlan,
    handleSaCreateExerciseTemplate,
    handleSaDeleteExerciseTemplate,
    handleSaUpdateSettings,
    handleSaViewClinicDetails,
    handleSaToggleUserStatus,
    handleSaResetUserPassword,
    handleSaMarkNotificationRead,
    apiFetch,
    user
  } = useAppContext();

  return (
    <>
          {currentView === 'sa-dashboard' && saKPIs && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Platform Control Dashboard</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Welcome back, Platform Super Admin. Here is the operational state of the SaaS ecosystem.</p>
              </div>

              {/* platform metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>🏢</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Clinics</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.totalClinics}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saKPIs.activeClinics} Active | {saKPIs.suspendedClinics} Suspended</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📍</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Total Branches</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.totalBranches}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Physical clinic offices</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>👥</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Staff & Patients</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.totalStaff + saKPIs.totalPatients}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saKPIs.totalStaff} Staff | {saKPIs.totalPatients} Patients</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📅</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Sessions Today</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{saKPIs.apptsToday}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{saKPIs.apptsThisMonth} This Month</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>💳</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>SaaS MRR</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--secondary)' }}>₹{saKPIs.totalRevenue}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>₹{saKPIs.pendingPayments} Pending Dues</span>
                </div>
              </div>

              {/* health & notifications */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🩺 System Operational Health</h3>
                  {saHealth && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                        <span>API Server Gateway</span>
                        <span style={{ color: '#10B981', fontWeight: 'bold' }}>● {saHealth.api}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                        <span>Database Server (MongoDB)</span>
                        <span style={{ color: saHealth.database === 'Operational' ? '#10B981' : '#F43F5E', fontWeight: 'bold' }}>● {saHealth.database}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid var(--border-light)' }}>
                        <span>SMS & Email Notification Microservice</span>
                        <span style={{ color: '#10B981', fontWeight: 'bold' }}>● {saHealth.notifications}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Cron Daemon Background Jobs</span>
                        <span style={{ color: '#10B981', fontWeight: 'bold' }}>● {saHealth.jobs}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '280px', overflowY: 'auto' }}>
                  <h3 style={{ marginBottom: '10px' }}>🔔 Pending Platform Alerts</h3>
                  {saSystemNotifications.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', marginTop: '20px' }}>No system notifications.</p>
                  ) : (
                    saSystemNotifications.map(n => (
                      <div key={n._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                        <div style={{ fontSize: '0.85rem' }}>
                          <strong style={{ color: n.type === 'Error' ? 'var(--accent)' : 'var(--primary)' }}>[{n.type}] </strong>
                          <span>{n.message}</span>
                        </div>
                        <button className="btn btn-outline" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => handleSaMarkNotificationRead(n._id)}>Dismiss</button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* recent activity */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>🛡️ Recent Audit Log Activity</h3>
                <div className="table-container">
                  <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>User</th>
                        <th>Action</th>
                        <th>Resource Target</th>
                        <th>IP</th>
                        <th>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saRecentActivity.slice(0, 5).map(log => (
                        <tr key={log._id}>
                          <td>{new Date(log.createdAt).toLocaleString()}</td>
                          <td><code>{log.user}</code></td>
                          <td>{log.action}</td>
                          <td>{log.resource}</td>
                          <td>{log.ip}</td>
                          <td>
                            <span className={`badge ${log.result === 'Success' ? 'badge-success' : 'badge-danger'}`}>{log.result}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - CLINIC TENANTS */}
          {currentView === 'sa-clinics' && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '30px' }}>
              {/* onboard form */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Manual Clinic Tenant Onboarding</h3>
                <form onSubmit={handleSaCreateClinic}>
                  <div className="form-group">
                    <label className="form-label">Clinic Name</label>
                    <input type="text" className="form-input" value={newSaClinicName} onChange={e => setNewSaClinicName(e.target.value)} placeholder="Apex Health" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unique Code Prefix</label>
                    <input type="text" className="form-input" value={newSaClinicCode} onChange={e => setNewSaClinicCode(e.target.value)} placeholder="APEX01" required />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" className="form-input" value={newSaClinicEmail} onChange={e => setNewSaClinicEmail(e.target.value)} placeholder="contact@apex.com" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number</label>
                      <input type="text" className="form-input" value={newSaClinicPhone} onChange={e => setNewSaClinicPhone(e.target.value)} placeholder="555-123-4567" required />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Office Address</label>
                    <input type="text" className="form-input" value={newSaClinicAddress} onChange={e => setNewSaClinicAddress(e.target.value)} placeholder="123 Main St" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Subscription Plan</label>
                    <select className="form-select" value={newSaClinicSub} onChange={e => setNewSaClinicSub(e.target.value)}>
                      <option value="Free">Free Plan</option>
                      <option value="Basic">Basic Plan</option>
                      <option value="Premium">Premium Plan</option>
                    </select>
                  </div>
                  <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', marginTop: '15px', marginBottom: '15px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '12px' }}>Clinic Administrator Details</h4>
                    <div className="form-group">
                      <label className="form-label">Admin Full Name</label>
                      <input type="text" className="form-input" value={newSaAdminName} onChange={e => setNewSaAdminName(e.target.value)} placeholder="John Smith" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Admin Email</label>
                      <input type="email" className="form-input" value={newSaAdminEmail} onChange={e => setNewSaAdminEmail(e.target.value)} placeholder="admin@apex.com" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Admin Initial Password</label>
                      <input type="password" className="form-input" value={newSaAdminPassword} onChange={e => setNewSaAdminPassword(e.target.value)} placeholder="••••••••" required />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Register Clinic Tenant</button>
                </form>
              </div>

              {/* clinics list */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Registered SaaS Clinic Tenants</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Clinic Name</th>
                        <th>Unique Code</th>
                        <th>Subscription</th>
                        <th>Branches / Staff</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clinics.map(c => (
                        <tr key={c._id}>
                          <td style={{ fontWeight: '600' }}>{c.name}</td>
                          <td><code>{c.code}</code></td>
                          <td>
                            <select 
                              className="form-select" 
                              style={{ width: 'auto', padding: '4px', fontSize: '0.8rem' }}
                              value={c.subscription}
                              onChange={(e) => handleSaUpgradeSubscription(c._id, e.target.value)}
                            >
                              <option value="Free">Free</option>
                              <option value="Basic">Basic</option>
                              <option value="Premium">Premium</option>
                            </select>
                          </td>
                          <td>{c.branchesCount || 0} branches / {c.staffCount || 0} staff</td>
                          <td>
                            <span className={`badge ${c.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{c.status}</span>
                          </td>
                          <td style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => handleSaViewClinicDetails(c)}>View</button>
                            <button 
                              className={`btn ${c.status === 'Active' ? 'btn-danger' : 'btn-secondary'}`} 
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }} 
                              onClick={() => handleSaToggleClinicStatus(c._id, c.status)}
                            >
                              {c.status === 'Active' ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - CLINIC DRILL-DOWN DETAILS */}
          {currentView === 'sa-clinic-details' && saSelectedClinic && saSelectedClinicDetails && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                  <button className="btn btn-outline" style={{ marginBottom: '15px' }} onClick={() => setCurrentView('sa-clinics')}>← Back to Clinics</button>
                  <h2>Tenant Details: {saSelectedClinic.name} (Code: <code>{saSelectedClinic.code}</code>)</h2>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <span className={`badge ${saSelectedClinicDetails.clinic.status === 'Active' ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '1rem', padding: '8px 16px' }}>Status: {saSelectedClinicDetails.clinic.status}</span>
                  <span className="badge badge-info" style={{ fontSize: '1rem', padding: '8px 16px' }}>Plan: {saSelectedClinicDetails.clinic.subscription}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ marginBottom: '15px' }}>General Information</h4>
                  <p style={{ marginBottom: '8px' }}><strong>Email:</strong> {saSelectedClinicDetails.clinic.email || 'N/A'}</p>
                  <p style={{ marginBottom: '8px' }}><strong>Phone:</strong> {saSelectedClinicDetails.clinic.phone || 'N/A'}</p>
                  <p style={{ marginBottom: '8px' }}><strong>Address:</strong> {saSelectedClinicDetails.clinic.address || 'N/A'}</p>
                  <p style={{ marginBottom: '8px' }}><strong>Created:</strong> {new Date(saSelectedClinicDetails.clinic.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ marginBottom: '15px' }}>Branches ({saSelectedClinicDetails.branches.length})</h4>
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                      <thead>
                        <tr>
                          <th>Branch Name</th>
                          <th>Address</th>
                        </tr>
                      </thead>
                      <tbody>
                        {saSelectedClinicDetails.branches.map(b => (
                          <tr key={b._id}>
                            <td style={{ fontWeight: '600' }}>{b.name}</td>
                            <td>{b.address}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '24px', marginBottom: '40px' }}>
                <h4 style={{ marginBottom: '15px' }}>Registered Staff Accounts ({saSelectedClinicDetails.staff.length})</h4>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Assigned Office</th>
                        <th>Account Status</th>
                        <th>Action controls</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saSelectedClinicDetails.staff.map(s => (
                        <tr key={s._id}>
                          <td style={{ fontWeight: '600' }}>{s.name}</td>
                          <td>{s.email}</td>
                          <td><span className="badge badge-info">{s.role}</span></td>
                          <td>{s.branch ? s.branch.name : 'Central'}</td>
                          <td>
                            <span className={`badge ${s.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{s.status || 'Active'}</span>
                          </td>
                          <td style={{ display: 'flex', gap: '8px' }}>
                            <button 
                              className={`btn ${s.status === 'Active' ? 'btn-danger' : 'btn-secondary'}`} 
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => handleSaToggleUserStatus(s._id, s.status || 'Active')}
                            >
                              {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button 
                              className="btn btn-outline" 
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => {
                                const newP = prompt('Enter new password for staff account (at least 6 characters):');
                                if (newP) handleSaResetUserPassword(s._id, newP);
                              }}
                            >
                              Reset Pass
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '24px' }}>
                <h4 style={{ marginBottom: '15px' }}>SaaS Subscription Invoices</h4>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Invoice ID</th>
                        <th>Billing Date</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {saSelectedClinicDetails.invoices.map(inv => (
                        <tr key={inv._id}>
                          <td><code>{inv.invoiceNumber}</code></td>
                          <td>{new Date(inv.billingDate).toLocaleDateString()}</td>
                          <td style={{ fontWeight: 'bold' }}>${inv.amount}</td>
                          <td>
                            <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-danger'}`}>{inv.status}</span>
                          </td>
                          <td>
                            {inv.status === 'Pending' && (
                              <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => handleSaCollectInvoice(inv._id)}>Collect Cash</button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - PLATFORM BRANCHES */}
          {currentView === 'sa-branches' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '20px' }}>Platform Branches Oversight</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Branch Name</th>
                      <th>Clinic Tenant</th>
                      <th>Branch Address</th>
                      <th>Staff Count</th>
                      <th>Patients Count</th>
                      <th>Appointments Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saBranches.map(b => (
                      <tr key={b._id}>
                        <td style={{ fontWeight: '600' }}>{b.name}</td>
                        <td>{b.clinic ? `${b.clinic.name} (${b.clinic.code})` : 'N/A'}</td>
                        <td>{b.address}</td>
                        <td>{b.staffCount} staff</td>
                        <td>{b.patientsCount} patients</td>
                        <td>{b.appointmentsCount} appointments</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - PLATFORM USERS */}
          {currentView === 'sa-users' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '20px' }}>Platform Roster (Staff Users)</h2>
              <div className="table-container">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Clinic Tenant</th>
                      <th>Assigned Branch</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saUsers.map(u => (
                      <tr key={u._id}>
                        <td style={{ fontWeight: '600' }}>{u.name}</td>
                        <td>{u.email}</td>
                        <td><span className="badge badge-info">{u.role}</span></td>
                        <td>{u.clinic ? `${u.clinic.name} (${u.clinic.code})` : 'N/A'}</td>
                        <td>{u.branch ? u.branch.name : 'Central'}</td>
                        <td>
                          <span className={`badge ${u.status === 'Active' ? 'badge-success' : 'badge-danger'}`}>{u.status || 'Active'}</span>
                        </td>
                        <td style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className={`btn ${u.status === 'Active' ? 'btn-danger' : 'btn-secondary'}`}
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            onClick={() => handleSaToggleUserStatus(u._id, u.status || 'Active')}
                          >
                            {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                          <button 
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                            onClick={() => {
                              const newP = prompt('Enter new password (at least 6 characters):');
                              if (newP) handleSaResetUserPassword(u._id, newP);
                            }}
                          >
                            Reset Password
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - SUBSCRIPTIONS & PLANS */}
          {currentView === 'sa-subscriptions' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 5fr', gap: '30px' }}>
              {/* Left Column: Define plans and active tiers */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Create plan form */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Define SaaS Subscription Plan</h3>
                  <form onSubmit={handleSaCreatePlan}>
                    <div className="form-group">
                      <label className="form-label">Plan Name</label>
                      <input type="text" className="form-input" value={newPlanName} onChange={e => setNewPlanName(e.target.value)} placeholder="Enterprise" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Price (USD)</label>
                      <input type="number" className="form-input" value={newPlanPrice} onChange={e => setNewPlanPrice(e.target.value)} placeholder="299" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Billing Cycle</label>
                      <select className="form-select" value={newPlanCycle} onChange={e => setNewPlanCycle(e.target.value)}>
                        <option value="Monthly">Monthly</option>
                        <option value="Annual">Annual</option>
                      </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                      <div className="form-group">
                        <label className="form-label">Max Branches</label>
                        <input type="number" className="form-input" value={newPlanMaxBranches} onChange={e => setNewPlanMaxBranches(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Staff</label>
                        <input type="number" className="form-input" value={newPlanMaxStaff} onChange={e => setNewPlanMaxStaff(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Patients</label>
                        <input type="number" className="form-input" value={newPlanMaxPatients} onChange={e => setNewPlanMaxPatients(e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Included Features (comma-separated)</label>
                      <input type="text" className="form-input" value={newPlanFeatures} onChange={e => setNewPlanFeatures(e.target.value)} placeholder="Billing, Messaging, Reports" />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>Create Subscription Plan</button>
                  </form>
                </div>

                {/* Plans List */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '15px' }}>Active SaaS Tiers</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saPlans.map(p => (
                      <div key={p._id} style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                          <span>{p.name} Tier</span>
                          <span style={{ color: 'var(--secondary)' }}>₹{p.price}/{p.billingCycle.toLowerCase().slice(0,2)}</span>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                          Limits: {p.maxBranches} branches | {p.maxStaff} staff | {p.maxPatients} patients
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Clinic Subscriptions Dashboard & Invoices Ledger */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                {/* Section B: Clinic Subscriptions */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🏢 Active Clinic Tenant Subscriptions</h3>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Clinic</th>
                          <th>Current Plan</th>
                          <th>Billing Cycle</th>
                          <th>Expiry Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {clinics.map(c => (
                          <tr key={c._id}>
                            <td style={{ fontWeight: '600' }}>{c.name}</td>
                            <td>
                              <select 
                                className="form-select" 
                                style={{ padding: '4px', fontSize: '0.85rem', width: 'auto' }}
                                value={c.subscription}
                                onChange={(e) => handleSaUpgradeSubscription(c._id, e.target.value)}
                              >
                                <option value="Free">Free</option>
                                <option value="Basic">Basic</option>
                                <option value="Premium">Premium</option>
                              </select>
                            </td>
                            <td>{c.subscriptionBillingCycle || 'Monthly'}</td>
                            <td>{c.subscriptionExpiryDate ? new Date(c.subscriptionExpiryDate).toLocaleDateString() : 'N/A'}</td>
                            <td>
                              <span className={`badge ${c.subscriptionStatus === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                                {c.subscriptionStatus || 'Active'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button 
                                  className="btn btn-outline" 
                                  style={{ padding: '4px 8px', fontSize: '0.75rem' }} 
                                  onClick={() => handleSaExtendSubscription(c._id, 30)}
                                >
                                  +30 Days
                                </button>
                                {c.subscriptionStatus !== 'Cancelled' && (
                                  <button 
                                    className="btn btn-danger" 
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }} 
                                    onClick={() => handleSaCancelSubscription(c._id)}
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Billing History Invoice Ledger */}
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>SaaS Subscription Payments Ledger</h3>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Clinic</th>
                          <th>Invoice Number</th>
                          <th>Plan</th>
                          <th>Amount</th>
                          <th>Billing Date</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {saInvoices.map(inv => (
                          <tr key={inv._id}>
                            <td>{inv.clinic ? inv.clinic.name : 'N/A'}</td>
                            <td><code>{inv.invoiceNumber}</code></td>
                            <td>{inv.planName}</td>
                            <td style={{ fontWeight: 'bold' }}>₹{inv.amount}</td>
                            <td>{new Date(inv.billingDate).toLocaleDateString()}</td>
                            <td>
                              <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-danger'}`}>{inv.status}</span>
                            </td>
                            <td>
                              {inv.status === 'Pending' && (
                                <button className="btn btn-secondary" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => handleSaCollectInvoice(inv._id)}>Collect Cash</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - ANALYTICS */}
          {currentView === 'sa-analytics' && saAnalytics && (
            <div>
              <h2 style={{ marginBottom: '20px' }}>SaaS Platform Growth Analytics</h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🏢 Clinic Onboardings Timeline</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.clinicsTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>{item.count} clinics registered</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>🧑‍🦽 Patient Registry Growth</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.patientsTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>{item.count} patients onboarded</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>📅 Appointment Volume History</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.appointmentsTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>{item.count} consultations done</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h3 style={{ marginBottom: '20px' }}>💰 Platform Billing MRR Trend</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {saAnalytics.revenueTimeline.map(item => (
                      <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '8px', borderBottom: '1px solid var(--border-light)', color: 'var(--secondary)' }}>
                        <span style={{ fontWeight: 'bold' }}>{item._id || 'Initial'}</span>
                        <span>₹{item.revenue} MRR Revenue Paid</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - EXERCISE LIBRARY */}
          {currentView === 'sa-exercises' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              {/* register template form */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Register Exercise Template</h3>
                <form onSubmit={handleSaCreateExerciseTemplate}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Exercise Name</label>
                      <input type="text" className="form-input" value={newSaExTitle} onChange={e => setNewSaExTitle(e.target.value)} placeholder="Knee Extension" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Body Part</label>
                      <select className="form-select" value={newSaExBodyPart} onChange={e => setNewSaExBodyPart(e.target.value)}>
                        <option value="Knee">Knee</option>
                        <option value="Shoulder">Shoulder</option>
                        <option value="Spine">Spine</option>
                        <option value="Neck">Neck</option>
                        <option value="Ankle">Ankle</option>
                        <option value="Elbow">Elbow</option>
                        <option value="Hip">Hip</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Description</label>
                    <input type="text" className="form-input" value={newSaExDesc} onChange={e => setNewSaExDesc(e.target.value)} placeholder="Short clinical overview..." required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Detailed Execution Instructions</label>
                    <textarea className="form-input" style={{ height: '70px' }} value={newSaExInstructions} onChange={e => setNewSaExInstructions(e.target.value)} placeholder="Step 1: Sit straight. Step 2: Raise leg..." required></textarea>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Category</label>
                      <select className="form-select" value={newSaExCategory} onChange={e => setNewSaExCategory(e.target.value)}>
                        <option value="Rehabilitation">Rehabilitation</option>
                        <option value="Mobility">Mobility</option>
                        <option value="Strength">Strength</option>
                        <option value="Stretching">Stretching</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Equipment</label>
                      <input type="text" className="form-input" value={newSaExEquipment} onChange={e => setNewSaExEquipment(e.target.value)} placeholder="None, Band, Kettlebell" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Video Embed URL (YouTube/Vimeo)</label>
                      <input type="text" className="form-input" value={newSaExVideoUrl} onChange={e => setNewSaExVideoUrl(e.target.value)} placeholder="https://youtube.com/embed/..." />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Thumbnail Image URL</label>
                      <input type="text" className="form-input" value={newSaExThumbnail} onChange={e => setNewSaExThumbnail(e.target.value)} placeholder="https://..." />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    <div className="form-group">
                      <label className="form-label">Reps</label>
                      <input type="text" className="form-input" value={newSaExReps} onChange={e => setNewSaExReps(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Frequency</label>
                      <input type="text" className="form-input" value={newSaExFreq} onChange={e => setNewSaExFreq(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Duration (min)</label>
                      <input type="number" className="form-input" value={newSaExDuration} onChange={e => setNewSaExDuration(e.target.value)} required />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div className="form-group">
                      <label className="form-label">Difficulty</label>
                      <select className="form-select" value={newSaExDifficulty} onChange={e => setNewSaExDifficulty(e.target.value)}>
                        <option value="Easy">Easy</option>
                        <option value="Medium">Medium</option>
                        <option value="Hard">Hard</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={newSaExStatus} onChange={e => setNewSaExStatus(e.target.value)}>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '15px' }}>Add Global Exercise Template</button>
                </form>
              </div>

              {/* template items */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <h3 style={{ marginBottom: '20px' }}>Global Exercise Library</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px', maxHeight: '600px', overflowY: 'auto' }}>
                  {saExerciseTemplates.map(ex => (
                    <div key={ex._id} style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h4 style={{ color: 'var(--primary)' }}>{ex.title}</h4>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <span className="badge badge-info">{ex.difficulty}</span>
                          <span className="badge badge-secondary">{ex.bodyPart || 'General'}</span>
                        </div>
                      </div>
                      {ex.thumbnail && (
                        <img src={ex.thumbnail} alt={ex.title} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border-light)' }} />
                      )}
                      <p style={{ fontSize: '0.85rem', color: 'white', fontWeight: 'bold' }}>{ex.description}</p>
                      {ex.instructions && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(0,0,0,0.15)', padding: '8px', borderRadius: '4px' }}>
                          <strong>Instructions:</strong> {ex.instructions}
                        </p>
                      )}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>📂 Category: {ex.category || 'Rehabilitation'}</span>
                        <span>🛠️ Equipment: {ex.equipment || 'None'}</span>
                        <span>🔄 Reps: {ex.repetitions}</span>
                        <span>📅 Freq: {ex.frequency}</span>
                        <span>⏱️ Duration: {ex.duration} mins</span>
                        <span>🟢 Status: {ex.status || 'Active'}</span>
                      </div>
                      <button className="btn btn-danger" style={{ width: 'fit-content', padding: '4px 10px', fontSize: '0.75rem', alignSelf: 'flex-end', marginTop: '10px' }} onClick={() => handleSaDeleteExerciseTemplate(ex._id)}>Delete Template</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - AUDIT LOGS */}
          {currentView === 'sa-audit' && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h2 style={{ marginBottom: '20px' }}>SaaS Security Audit Ledger</h2>
              <div className="table-container">
                <table className="custom-table" style={{ fontSize: '0.85rem' }}>
                  <thead>
                    <tr>
                      <th>Time Timestamp</th>
                      <th>Actor User</th>
                      <th>Action Performed</th>
                      <th>Resource Context</th>
                      <th>Client IP</th>
                      <th>Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saAuditLogs.map(log => (
                      <tr key={log._id}>
                        <td>{new Date(log.createdAt).toLocaleString()}</td>
                        <td><code>{log.user}</code></td>
                        <td>{log.action}</td>
                        <td>{log.resource}</td>
                        <td>{log.ip}</td>
                        <td>
                          <span className={`badge ${log.result === 'Success' ? 'badge-success' : 'badge-danger'}`}>{log.result}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - SYSTEM HEALTH */}
          {currentView === 'sa-health' && saHealth && (
            <div className="glass-panel" style={{ padding: '24px', maxWidth: '600px' }}>
              <h2 style={{ marginBottom: '20px' }}>System Diagnostics Health Checks</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>🖥️</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>Application Server API Gateway</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Active & Operational (Port 5000)</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>💾</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>MongoDB Database Server</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Operational (Mongoose Connection State: {saHealth.database})</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>📨</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>SMS / Email Alert Dispatcher</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Operational (Jobs worker listening)</p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
                  <span style={{ fontSize: '2rem' }}>⚙️</span>
                  <div>
                    <h4 style={{ fontWeight: 'bold' }}>Cron Job Daemon scheduler</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status: Active (Automatic follow-up simulations running)</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SUPER ADMIN - platform SETTINGS */}
          {currentView === 'sa-settings' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '800px', margin: '0 auto' }}>
              <h2 style={{ marginBottom: '25px', borderBottom: '1px solid var(--border-light)', paddingBottom: '15px' }}>🛠️ Platform Configuration Settings</h2>
              <form onSubmit={handleSaUpdateSettings}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                  {/* General Configs */}
                  <div>
                    <h3 style={{ fontSize: '1rem', color: 'var(--primary)', marginBottom: '15px' }}>🏢 General Settings</h3>
                    <div className="form-group">
                      <label className="form-label">Platform App Name</label>
                      <input type="text" className="form-input" value={saPlatformName} onChange={e => setSaPlatformName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Global Support Email Address</label>
                      <input type="email" className="form-input" value={saSupportEmail} onChange={e => setSaSupportEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Global Support Contact Phone</label>
                      <input type="text" className="form-input" value={saSupportPhone} onChange={e => setSaSupportPhone(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Platform Logo URL</label>
                      <input type="text" className="form-input" value={saPlatformLogo} onChange={e => setSaPlatformLogo(e.target.value)} placeholder="https://..." />
                    </div>
                  </div>

                  {/* Security & System Defaults */}
                  <div>
                    <h3 style={{ fontSize: '1rem', color: 'var(--secondary)', marginBottom: '15px' }}>🔒 Security & System Defaults</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Min Password Length</label>
                        <input type="number" className="form-input" value={saPasswordMinLength} onChange={e => setSaPasswordMinLength(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Max Login Attempts</label>
                        <input type="number" className="form-input" value={saMaxLoginAttempts} onChange={e => setSaMaxLoginAttempts(e.target.value)} required />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Session Duration (Days)</label>
                      <input type="number" className="form-input" value={saSessionDuration} onChange={e => setSaSessionDuration(e.target.value)} required />
                    </div>

                    <h3 style={{ fontSize: '1rem', color: 'var(--accent)', marginTop: '20px', marginBottom: '15px' }}>📅 Appointment & Notification Defaults</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Appt Duration (Min)</label>
                        <input type="number" className="form-input" value={saDefaultApptDuration} onChange={e => setSaDefaultApptDuration(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Cancellation Period (Hrs)</label>
                        <input type="number" className="form-input" value={saDefaultCancellationPeriod} onChange={e => setSaDefaultCancellationPeriod(e.target.value)} required />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Appt Reminder (Hrs)</label>
                        <input type="number" className="form-input" value={saApptReminderTiming} onChange={e => setSaApptReminderTiming(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Exercise Reminder Freq</label>
                        <select className="form-select" value={saExerciseReminderSettings} onChange={e => setSaExerciseReminderSettings(e.target.value)}>
                          <option value="Daily">Daily</option>
                          <option value="Twice Daily">Twice Daily</option>
                          <option value="Weekly">Weekly</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '25px' }}>Save SaaS Configuration Parameters</button>
              </form>
            </div>
          )}

    </>
  );
}
