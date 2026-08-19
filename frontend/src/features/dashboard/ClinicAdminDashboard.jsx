import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function ClinicAdminDashboard() {
  const {
    currentView, setCurrentView,
    caKPIs, setCaKPIs,
    caApptsToday, setCaApptsToday,
    caBranchStats, setCaBranchStats,
    caProfile, setCaProfile,
    caSettingsState, setCaSettingsState,
    caTherapistWorkloads, setCaTherapistWorkloads,
    caAuditLogs, setCaAuditLogs,
    caReportsData, setCaReportsData,
    caExerciseTemplates, setCaExerciseTemplates,
    caProfileName, setCaProfileName,
    caProfileEmail, setCaProfileEmail,
    caProfilePhone, setCaProfilePhone,
    caProfileAddress, setCaProfileAddress,
    caProfileWebsite, setCaProfileWebsite,
    caProfileTimezone, setCaProfileTimezone,
    caProfileHoursMonFri, setCaProfileHoursMonFri,
    caProfileHoursSat, setCaProfileHoursSat,
    caSettingsDuration, setCaSettingsDuration,
    caSettingsPolicy, setCaSettingsPolicy,
    caSettingsWindow, setCaSettingsWindow,
    caSettingsEmergency, setCaSettingsEmergency,
    newCaExTitle, setNewCaExTitle,
    newCaExDesc, setNewCaExDesc,
    newCaExVideoUrl, setNewCaExVideoUrl,
    newCaExReps, setNewCaExReps,
    newCaExFreq, setNewCaExFreq,
    newCaExDuration, setNewCaExDuration,
    newCaExDifficulty, setNewCaExDifficulty,
    newInvoicePatient, setNewInvoicePatient,
    newInvoiceAmount, setNewInvoiceAmount,
    newInvoiceDesc, setNewInvoiceDesc,
    baBranchName, setBaBranchName,
    baBranchAddress, setBaBranchAddress,
    baBranchPhone, setBaBranchPhone,
    baBranchEmail, setBaBranchEmail,
    baBranchOpeningHours, setBaBranchOpeningHours,
    baBranchTimezone, setBaBranchTimezone,
    baBranchStatus, setBaBranchStatus,
    baProfileName, setBaProfileName,
    baProfileEmail, setBaProfileEmail,
    baProfilePhone, setBaProfilePhone,
    baProfilePassword, setBaProfilePassword,
    editingTherapistId, setEditingTherapistId,
    editingFeeValue, setEditingFeeValue,
    newClinicCode, setNewClinicCode,
    newClinicName, setNewClinicName,
    newStaffName, setNewStaffName,
    newStaffEmail, setNewStaffEmail,
    newStaffPassword, setNewStaffPassword,
    newStaffRole, setNewStaffRole,
    newStaffBranch, setNewStaffBranch,
    newBranchName, setNewBranchName,
    newBranchAddress, setNewBranchAddress,
    newBranchAdminName, setNewBranchAdminName,
    newBranchAdminEmail, setNewBranchAdminEmail,
    newBranchAdminPassword, setNewBranchAdminPassword,
    newPatientName, setNewPatientName,
    newPatientEmail, setNewPatientEmail,
    newPatientPassword, setNewPatientPassword,
    newPatientPhone, setNewPatientPhone,
    newPatientBranch, setNewPatientBranch,
    newPatientTherapist, setNewPatientTherapist,
    newPatientMedicalHistory, setNewPatientMedicalHistory,
    newPatientInjuryNotes, setNewPatientInjuryNotes,
    newApptPatient, setNewApptPatient,
    newApptTherapist, setNewApptTherapist,
    newApptBranch, setNewApptBranch,
    newApptDate, setNewApptDate,
    newApptDuration, setNewApptDuration,
    newApptNotes, setNewApptNotes,
    newExTitle, setNewExTitle,
    newExDesc, setNewExDesc,
    newExVideoUrl, setNewExVideoUrl,
    newExReps, setNewExReps,
    newExFreq, setNewExFreq,
    newExDuration, setNewExDuration,
    newExDifficulty, setNewExDifficulty,
    newProgressPain, setNewProgressPain,
    newProgressMobility, setNewProgressMobility,
    newProgressRecovery, setNewProgressRecovery,
    newProgressNotes, setNewProgressNotes,
    newBillPatient, setNewBillPatient,
    newBillAmount, setNewBillAmount,
    newBillDesc, setNewBillDesc,
    branches, selectedBranchId,
    staff, patients, appointments, payments,
    selectedPatient, setSelectedPatient,
    patientProgress, setPatientProgress,
    patientExercises, setPatientExercises,
    patientPrescriptions, setPatientPrescriptions,
    appointmentRequests, setAppointmentRequests,
    selectedRequest, setSelectedRequest,
    selectedRequestSlots, setSelectedRequestSlots,
    selectedSlotTime, setSelectedSlotTime,
    rejectionReasonText, setRejectionReasonText,
    rejectionSuggestions, setRejectionSuggestions,
    user, apiFetch,
    
    // Handlers
    handleCaUpdateProfile,
    handleCaUpdateSettings,
    handleCaCreateBranch,
    handleCaToggleBranchStatus,
    handleCaCreateStaff,
    handleCaToggleStaffStatus,
    handleCaResetStaffPassword,
    handleCaCreateExerciseTemplate,
    handleCaToggleExerciseTemplate,
    handleCaImportGlobalExercise,
    handleCaCreateInvoice,
    handleCaCollectPayment,
    handleCaCreatePatient,
    handleCaCreateAppointment,
    handleBaUpdateBranch,
    handleBaUpdateProfile,
    handleCreateStaff,
    handleCreateBranch,
    handleCreatePatient,
    handleViewPatientDetails,
    handleSaveClinicalProfile,
    handleSaveTreatmentPlan,
    handleAddMedicalDoc,
    handleAddPrescriptionMedication,
    handleRemovePrescriptionMedication,
    handlePrescriptionMedicationChange,
    handleSavePrescription,
    handleDeletePrescription,
    handleTogglePrescriptionStatus,
    handlePrescribeExercise,
    handleAddProgressLog,
    handleUpdateApptStatus,
    handlePayCash,
    handleAuthorizeException,
    handleAcceptRequest,
    handleRejectRequest,
    handleSelectRequest,
    handleScheduleRequest,
    handleApproveRequest,
    handleSimulateJobs,
    handleSaveTherapistFee,
    formatTime12h
  } = useAppContext();

  return (
    <>
          {currentView === 'ca-dashboard' && caKPIs && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Clinic Control Center</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Welcome back, Clinic Administrator. Here is the daily summary of operations.</p>
              </div>

              {/* stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📍</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Branches</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{caKPIs.branchesCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Locations</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>👥</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Total Staff</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{caKPIs.staffCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Therapists & Desk</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>🧑‍🦽</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Active Patients</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{caKPIs.patientsCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Scoped directory size</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📅</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Today's Appts</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--primary)' }}>{caKPIs.apptsToday}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sessions scheduled</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>💵</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Pending Invoices</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--accent)' }}>{caKPIs.pendingPaymentsCount}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Unpaid invoices</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>⚠️</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Missed Sessions</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--accent)' }}>{caKPIs.missedSessions}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Absent alerts</span>
                </div>
              </div>

              {/* quick actions & branch performance */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>⚡ Clinic Quick Actions</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-patients')} id="qa-add-patient">
                      + Add New Patient
                    </button>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-staff')} id="qa-add-staff">
                      + Register Staff
                    </button>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-branches')} id="qa-add-branch">
                      + Onboard Branch
                    </button>
                    <button className="btn btn-outline" onClick={() => setCurrentView('ca-appointments')} id="qa-schedule-appt">
                      + Schedule Appt
                    </button>
                  </div>
                </div>

                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📍 Branch-wise Performance</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '10px' }}>Branch Office</th>
                        <th style={{ padding: '10px' }}>Patients Size</th>
                        <th style={{ padding: '10px' }}>Sessions Today</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caBranchStats.length === 0 ? (
                        <tr>
                          <td colSpan="3" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No branches recorded.</td>
                        </tr>
                      ) : (
                        caBranchStats.map((b, idx) => (
                          <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '10px', fontWeight: '600' }}>{b.name}</td>
                            <td style={{ padding: '10px' }}>{b.patientsCount} patients</td>
                            <td style={{ padding: '10px', color: 'var(--primary)', fontWeight: '700' }}>{b.appointmentsCount} today</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* today's activity ledger */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Today's Appointments Calendar Agenda</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Time</th>
                      <th style={{ padding: '12px' }}>Patient</th>
                      <th style={{ padding: '12px' }}>Therapist</th>
                      <th style={{ padding: '12px' }}>Branch</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caApptsToday.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No appointments scheduled for today.</td>
                      </tr>
                    ) : (
                      caApptsToday.map((a) => (
                        <tr key={a._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{formatTime12h(a.startTime)}</td>
                          <td style={{ padding: '12px' }}>{a.patient ? a.patient.name : 'Unknown'}</td>
                          <td style={{ padding: '12px' }}>{a.therapist ? a.therapist.name : 'Unassigned'}</td>
                          <td style={{ padding: '12px' }}>{a.branch ? a.branch.name : 'Central'}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              background: a.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : a.status === 'Scheduled' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: a.status === 'Completed' ? 'var(--secondary)' : a.status === 'Scheduled' ? 'var(--primary)' : 'var(--accent)'
                            }}>
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - SETTINGS & PROFILE */}
          {currentView === 'ca-profile' && caProfile && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Clinic Configuration Center</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage your clinic profile branding, operating business hours, and scheduling parameters.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
                {/* Profile panel */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🏢 Clinic Corporate Profile</h3>
                  <form onSubmit={handleCaUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="clinic-profile-form">
                    <div className="form-group">
                      <label className="form-label">Clinic Name</label>
                      <input type="text" className="form-input" value={caProfileName} onChange={(e) => setCaProfileName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Support Email</label>
                      <input type="email" className="form-input" value={caProfileEmail} onChange={(e) => setCaProfileEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Support Phone</label>
                      <input type="text" className="form-input" value={caProfilePhone} onChange={(e) => setCaProfilePhone(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Headquarters Address</label>
                      <input type="text" className="form-input" value={caProfileAddress} onChange={(e) => setCaProfileAddress(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Website Domain</label>
                      <input type="text" className="form-input" value={caProfileWebsite} onChange={(e) => setCaProfileWebsite(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Clinic Operating Timezone</label>
                      <select className="form-select" value={caProfileTimezone} onChange={(e) => setCaProfileTimezone(e.target.value)}>
                        <option value="UTC">UTC (Universal Coordinated Time)</option>
                        <option value="America/New_York">EST (Eastern Standard Time)</option>
                        <option value="America/Los_Angeles">PST (Pacific Standard Time)</option>
                        <option value="Asia/Calcutta">IST (Indian Standard Time)</option>
                      </select>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Mon-Fri Hours</label>
                        <input type="text" className="form-input" value={caProfileHoursMonFri} onChange={(e) => setCaProfileHoursMonFri(e.target.value)} />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Saturday Hours</label>
                        <input type="text" className="form-input" value={caProfileHoursSat} onChange={(e) => setCaProfileHoursSat(e.target.value)} />
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="save-profile-btn">
                      Update Clinic Profile
                    </button>
                  </form>
                </div>

                {/* Settings policy panel */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>⚙️ Booking & Scheduling Policies</h3>
                  <form onSubmit={handleCaUpdateSettings} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} id="clinic-settings-form">
                    <div className="form-group">
                      <label className="form-label">Default Consultation Duration (minutes)</label>
                      <input type="number" className="form-input" value={caSettingsDuration} onChange={(e) => setCaSettingsDuration(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Cancellation Lock Window (e.g. 24 hours notice)</label>
                      <input type="text" className="form-input" value={caSettingsPolicy} onChange={(e) => setCaSettingsPolicy(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Future Booking Limits (days in advance)</label>
                      <input type="number" className="form-input" value={caSettingsWindow} onChange={(e) => setCaSettingsWindow(e.target.value)} required />
                    </div>
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                      <input type="checkbox" id="caSettingsEmergency" checked={caSettingsEmergency} onChange={(e) => setCaSettingsEmergency(e.target.checked)} style={{ width: '18px', height: '18px' }} />
                      <label htmlFor="caSettingsEmergency" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Require emergency contact at patient signup</label>
                    </div>

                    <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)', borderRadius: '6px' }}>
                      <h4 style={{ fontSize: '0.85rem', marginBottom: '8px', color: 'var(--primary)' }}>🎫 Active Subscription Details</h4>
                      <p style={{ fontSize: '0.9rem', margin: '4px 0' }}>Subscription Tier: <strong style={{ color: 'white' }}>{caProfile.subscription}</strong></p>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Subscription tiers can only be modified by the SaaS Super Admin platform holder.</span>
                    </div>

                    <button type="submit" className="btn btn-secondary" style={{ marginTop: '10px' }} id="save-settings-btn">
                      Save Operating Rules
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - BRANCHES */}
          {currentView === 'ca-branches' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Location Settings</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Configure physical branches, addresses, office phone lines, and operating statuses.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* branches table list */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📍 Registered Offices</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Branch Name</th>
                        <th style={{ padding: '12px' }}>Address</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branches.map(b => (
                        <tr key={b._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{b.name}</td>
                          <td style={{ padding: '12px' }}>{b.address}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: b.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: b.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {b.status || 'Active'}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: b.status === 'Active' ? 'var(--accent)' : 'var(--secondary)', color: b.status === 'Active' ? 'var(--accent)' : 'var(--secondary)' }}
                              onClick={() => handleCaToggleBranchStatus(b._id, b.status || 'Active')}
                            >
                              {b.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* branch creation panel */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Add Branch Office</h3>
                  <form onSubmit={handleCaCreateBranch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-branch-form">
                    <div className="form-group">
                      <label className="form-label">Branch Name</label>
                      <input type="text" className="form-input" value={newBranchName} onChange={(e) => setNewBranchName(e.target.value)} placeholder="e.g. Apex North-End Branch" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Full Street Address</label>
                      <input type="text" className="form-input" value={newBranchAddress} onChange={(e) => setNewBranchAddress(e.target.value)} placeholder="e.g. 500 Medical Parkway, Suite B" required />
                    </div>

                    <div style={{ padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', borderRadius: '8px', marginTop: '10px' }}>
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '12px' }}>Branch Administrator Details</h4>
                      <div className="form-group">
                        <label className="form-label">Admin Full Name</label>
                        <input type="text" className="form-input" value={newBranchAdminName} onChange={e => setNewBranchAdminName(e.target.value)} placeholder="e.g. Robert Smith" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Admin Email</label>
                        <input type="email" className="form-input" value={newBranchAdminEmail} onChange={e => setNewBranchAdminEmail(e.target.value)} placeholder="e.g. north.admin@apex.com" required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Admin Password</label>
                        <input type="password" className="form-input" value={newBranchAdminPassword} onChange={e => setNewBranchAdminPassword(e.target.value)} placeholder="••••••••" required />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-branch-btn">
                      Onboard Branch
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - STAFF ROSTER */}
          {(currentView === 'ca-staff' || currentView === 'ba-staff-therapists' || currentView === 'ba-staff-receptionists') && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {currentView === 'ba-staff-therapists' ? 'Therapists Directory' : currentView === 'ba-staff-receptionists' ? 'Receptionist Staff' : 'Roster Directory'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage logins, passwords, assignments, and roles for all clinic employees.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* staff table */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>👥 Employee Directory</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Name</th>
                        <th style={{ padding: '12px' }}>Role</th>
                        <th style={{ padding: '12px' }}>Branch</th>
                        {(currentView === 'ba-staff-therapists' || currentView === 'ca-staff') && <th style={{ padding: '12px' }}>Appointment Fee</th>}
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staff
                        .filter(s => {
                          if (currentView === 'ba-staff-therapists') return s.role === 'THERAPIST';
                          if (currentView === 'ba-staff-receptionists') return s.role === 'RECEPTIONIST';
                          return true;
                        })
                        .map(s => (
                        <tr key={s._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px' }}>
                            <div style={{ fontWeight: '600' }}>{s.name}</div>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{s.email}</span>
                          </td>
                          <td style={{ padding: '12px' }}>{s.role}</td>
                          <td style={{ padding: '12px' }}>{s.branch ? s.branch.name : 'Central Hub'}</td>
                          {(currentView === 'ba-staff-therapists' || currentView === 'ca-staff') && (
                            <td style={{ padding: '12px' }}>
                              {s.role === 'THERAPIST' ? (
                                editingTherapistId === s._id ? (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                      type="number"
                                      className="form-input"
                                      style={{ width: '80px', padding: '4px 8px', fontSize: '0.9rem', minHeight: 'unset' }}
                                      value={editingFeeValue}
                                      onChange={(e) => setEditingFeeValue(e.target.value)}
                                    />
                                    <button
                                      className="btn btn-secondary"
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', minHeight: 'unset' }}
                                      onClick={() => handleSaveTherapistFee(s._id)}
                                    >
                                      Save
                                    </button>
                                    <button
                                      className="btn btn-outline"
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', minHeight: 'unset' }}
                                      onClick={() => setEditingTherapistId(null)}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ fontWeight: '600', color: 'var(--secondary)' }}>₹{s.appointmentFee || 0}</span>
                                    {['CLINIC_ADMIN', 'BRANCH_ADMIN'].includes(user.role) && (
                                      <button
                                        className="btn btn-outline"
                                        style={{ padding: '2px 6px', fontSize: '0.7rem', minHeight: 'unset', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                                        onClick={() => {
                                          setEditingTherapistId(s._id);
                                          setEditingFeeValue(s.appointmentFee || 0);
                                        }}
                                      >
                                        ✏️ Edit
                                      </button>
                                    )}
                                  </div>
                                )
                              ) : (
                                <span style={{ color: 'var(--text-muted)' }}>-</span>
                              )}
                            </td>
                          )}
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: s.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: s.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {s.status || 'Active'}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                              onClick={() => {
                                const newP = prompt('Enter new password for this staff member (min 6 chars):');
                                if (newP) handleCaResetStaffPassword(s._id, newP);
                              }}
                            >
                              🗝️ Reset Pass
                            </button>
                            <button
                              className="btn btn-outline"
                              style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: s.status === 'Active' ? 'var(--accent)' : 'var(--secondary)', color: s.status === 'Active' ? 'var(--accent)' : 'var(--secondary)' }}
                              onClick={() => handleCaToggleStaffStatus(s._id, s.status || 'Active')}
                              disabled={s._id === user.id}
                            >
                              {s.status === 'Active' ? 'Suspend' : 'Activate'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* staff add form */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Add Staff Member</h3>
                  <form onSubmit={handleCaCreateStaff} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-staff-form">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-input" value={newStaffName} onChange={(e) => setNewStaffName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email address</label>
                      <input type="email" className="form-input" value={newStaffEmail} onChange={(e) => setNewStaffEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Default Password</label>
                      <input type="password" className="form-input" value={newStaffPassword} onChange={(e) => setNewStaffPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Clinic Role</label>
                      <select className="form-select" value={newStaffRole} onChange={(e) => setNewStaffRole(e.target.value)}>
                        <option value="THERAPIST">Therapist (Clinical Role)</option>
                        <option value="RECEPTIONIST">Receptionist (Front-Desk)</option>
                        <option value="CLINIC_ADMIN">Clinic Admin (Co-Manager)</option>
                        <option value="BRANCH_ADMIN">Branch Admin (Location Manager)</option>
                      </select>
                    </div>
                    {user.role === 'CLINIC_ADMIN' ? (
                      <div className="form-group">
                        <label className="form-label">Primary Assigned Branch Office</label>
                        <select className="form-select" value={newStaffBranch} onChange={(e) => setNewStaffBranch(e.target.value)} required>
                          <option value="">Choose Branch</option>
                          {branches.map(b => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="form-group">
                        <label className="form-label">Branch Office (Auto-assigned)</label>
                        <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          {user.branch ? user.branch.name : 'Your assigned branch'}
                        </div>
                      </div>
                    )}
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-staff-btn">
                      Register Staff Account
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - THERAPISTS */}
          {currentView === 'ca-therapists' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Therapist Workloads</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Check clinical schedules, assigned patient volumes, and daily appointment counts.</p>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🩺 Therapist Operating Metrics</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Therapist</th>
                      <th style={{ padding: '12px' }}>Branch</th>
                      <th style={{ padding: '12px' }}>Active Patients</th>
                      <th style={{ padding: '12px' }}>Sessions Today</th>
                      <th style={{ padding: '12px' }}>Upcoming Sessions</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caTherapistWorkloads.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No therapists registered.</td>
                      </tr>
                    ) : (
                      caTherapistWorkloads.map(t => (
                        <tr key={t._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{t.name}</td>
                          <td style={{ padding: '12px' }}>{t.branchName}</td>
                          <td style={{ padding: '12px', color: 'white', fontWeight: '700' }}>{t.activePatientsCount} patients</td>
                          <td style={{ padding: '12px', color: 'var(--primary)', fontWeight: '700' }}>{t.apptsTodayCount} today</td>
                          <td style={{ padding: '12px' }}>{t.apptsUpcomingCount} scheduled</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: t.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: t.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {t.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - PATIENTS */}
          {(currentView === 'ca-patients' || currentView === 'ba-patients-register') && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {currentView === 'ba-patients-register' ? 'Onboard & Register Patient' : 'Patient Registry'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {currentView === 'ba-patients-register' 
                    ? 'Register new profiles and assign default practitioners scoped to your branch location.' 
                    : 'Add new profiles, search medical records, and adjust assigned therapists and branch locations.'}
                </p>
              </div>

              {currentView === 'ba-patients-register' ? (
                <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Register New Patient</h3>
                  <form onSubmit={handleCaCreatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-patient-form">
                    <div className="form-group">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-input" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address</label>
                      <input type="email" className="form-input" value={newPatientEmail} onChange={(e) => setNewPatientEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Account Password</label>
                      <input type="password" className="form-input" value={newPatientPassword} onChange={(e) => setNewPatientPassword(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Contact Phone</label>
                      <input type="text" className="form-input" value={newPatientPhone} onChange={(e) => setNewPatientPhone(e.target.value)} />
                    </div>
                    {user.role === 'CLINIC_ADMIN' ? (
                      <div className="form-group">
                        <label className="form-label">Primary Branch Office</label>
                        <select className="form-select" value={newPatientBranch} onChange={(e) => setNewPatientBranch(e.target.value)} required>
                          <option value="">Select Branch</option>
                          {branches.map(b => (
                            <option key={b._id} value={b._id}>{b.name}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="form-group">
                        <label className="form-label">Primary Branch (Auto-assigned)</label>
                        <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                          {user.branch ? user.branch.name : 'Your assigned branch'}
                        </div>
                      </div>
                    )}
                    <div className="form-group">
                      <label className="form-label">Assigned Therapist</label>
                      <select className="form-select" value={newPatientTherapist} onChange={(e) => setNewPatientTherapist(e.target.value)}>
                        <option value="">Select Therapist</option>
                        {staff.filter(s => s.role === 'THERAPIST').map(t => (
                          <option key={t._id} value={t._id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Injury / Admission Notes</label>
                      <textarea className="form-input" style={{ height: '80px', resize: 'none' }} value={newPatientInjuryNotes} onChange={(e) => setNewPatientInjuryNotes(e.target.value)} placeholder="Chronic knee pain" />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-patient-btn">
                      Register Patient Profile
                    </button>
                  </form>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                  {/* patients list with filters */}
                  <div className="glass-panel" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🧑‍🦽 Registered Patients</h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <th style={{ padding: '12px' }}>Patient</th>
                          <th style={{ padding: '12px' }}>Branch Office</th>
                          <th style={{ padding: '12px' }}>Assigned Practitioner</th>
                          <th style={{ padding: '12px' }}>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {patients.map(p => (
                          <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: '600' }}>{p.name}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{p.email} | {p.phone || 'No phone'}</span>
                            </td>
                            <td style={{ padding: '12px' }}>{p.primaryBranch ? p.primaryBranch.name || 'Central' : 'Central Hub'}</td>
                            <td style={{ padding: '12px' }}>{p.assignedTherapist ? p.assignedTherapist.name || 'Unassigned' : 'Unassigned'}</td>
                            <td style={{ padding: '12px' }}>
                              <button
                                className="btn btn-outline"
                                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                onClick={() => {
                                  setSelectedPatient(p);
                                  setCurrentView('ca-patient-details');
                                }}
                              >
                                🔍 View Clinical Folder
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* patient registration panel */}
                  <div className="glass-panel" style={{ padding: '30px' }}>
                    <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Register New Patient</h3>
                    <form onSubmit={handleCaCreatePatient} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-patient-form">
                      <div className="form-group">
                        <label className="form-label">Full Name</label>
                        <input type="text" className="form-input" value={newPatientName} onChange={(e) => setNewPatientName(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <input type="email" className="form-input" value={newPatientEmail} onChange={(e) => setNewPatientEmail(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Account Password</label>
                        <input type="password" className="form-input" value={newPatientPassword} onChange={(e) => setNewPatientPassword(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Contact Phone</label>
                        <input type="text" className="form-input" value={newPatientPhone} onChange={(e) => setNewPatientPhone(e.target.value)} />
                      </div>
                      {user.role === 'CLINIC_ADMIN' ? (
                        <div className="form-group">
                          <label className="form-label">Primary Branch Office</label>
                          <select className="form-select" value={newPatientBranch} onChange={(e) => setNewPatientBranch(e.target.value)} required>
                            <option value="">Select Branch</option>
                            {branches.map(b => (
                              <option key={b._id} value={b._id}>{b.name}</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="form-group">
                          <label className="form-label">Primary Branch (Auto-assigned)</label>
                          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {user.branch ? user.branch.name : 'Your assigned branch'}
                          </div>
                        </div>
                      )}
                      <div className="form-group">
                        <label className="form-label">Assigned Therapist</label>
                        <select className="form-select" value={newPatientTherapist} onChange={(e) => setNewPatientTherapist(e.target.value)}>
                          <option value="">Select Therapist</option>
                          {staff.filter(s => s.role === 'THERAPIST').map(t => (
                            <option key={t._id} value={t._id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Injury / Admission Notes</label>
                        <textarea className="form-input" style={{ height: '80px', resize: 'none' }} value={newPatientInjuryNotes} onChange={(e) => setNewPatientInjuryNotes(e.target.value)} placeholder="e.g. Chronic shoulder impingement post-surgery" />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-patient-btn">
                        Register Patient Profile
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - PATIENT DETAILS DRILLDOWN */}
          {currentView === 'ca-patient-details' && selectedPatient && (
            <div>
              <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.85rem', marginBottom: '10px' }} onClick={() => { setSelectedPatient(null); setCurrentView('ca-patients'); }}>
                    ← Back to Patients Directory
                  </button>
                  <h1 style={{ fontSize: '2rem', marginBottom: '4px' }}>Folder: {selectedPatient.name}</h1>
                  <p style={{ color: 'var(--text-secondary)' }}>ID: {selectedPatient._id} | Assigned Site: {selectedPatient.primaryBranch ? selectedPatient.primaryBranch.name : 'Central Hub'}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                {/* personal card */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>👤 Personal Information</h4>
                    <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>Email: <span style={{ color: 'var(--text-secondary)' }}>{selectedPatient.email}</span></p>
                    <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>Phone: <span style={{ color: 'var(--text-secondary)' }}>{selectedPatient.phone || 'No phone'}</span></p>
                    <p style={{ fontSize: '0.9rem', margin: '6px 0' }}>Registered At: <span style={{ color: 'var(--text-secondary)' }}>{new Date(selectedPatient.createdAt).toLocaleDateString()}</span></p>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '10px', marginBottom: '15px' }}>⚠️ Clinical Restrictions Policy</h4>
                    <div style={{ padding: '12px', background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '6px', fontSize: '0.85rem', color: 'var(--accent)' }}>
                      <strong>Clinical Notes Locking:</strong> As Clinic Administrator, you have Read-Only view rights. Direct medical record editing, pain assessment charting, and prescription triggers are strictly reserved for the assigned Therapist.
                    </div>
                  </div>
                </div>

                {/* medical history, exercises, billing */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '15px' }}>🩺 Medical Admission Notes</h4>
                    <p style={{ fontSize: '0.95rem', background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '6px', border: '1px solid var(--border-light)' }}>
                      {selectedPatient.injuryNotes || 'No injury notes entered at registration.'}
                    </p>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '15px' }}>🏋️ Prescribed Exercises Library History</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <th style={{ padding: '10px' }}>Exercise Name</th>
                          <th style={{ padding: '10px' }}>Frequency</th>
                          <th style={{ padding: '10px' }}>Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.filter(a => a.patient && (a.patient._id === selectedPatient._id || a.patient === selectedPatient._id)).length === 0 ? (
                          <tr>
                            <td colSpan="3" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No exercise templates prescribed.</td>
                          </tr>
                        ) : (
                          <tr>
                            <td style={{ padding: '10px', fontWeight: '600' }}>Shoulder Extension Stretch</td>
                            <td style={{ padding: '10px' }}>3x / Daily</td>
                            <td style={{ padding: '10px' }}>10 mins</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h4 style={{ marginBottom: '15px' }}>💵 Financial Invoice Statements</h4>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                          <th style={{ padding: '10px' }}>Invoice ID</th>
                          <th style={{ padding: '10px' }}>Description</th>
                          <th style={{ padding: '10px' }}>Amount</th>
                          <th style={{ padding: '10px' }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {payments.filter(p => p.patient && (p.patient._id === selectedPatient._id || p.patient === selectedPatient._id)).length === 0 ? (
                          <tr>
                            <td colSpan="4" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>No invoice logs for this patient.</td>
                          </tr>
                        ) : (
                          payments.filter(p => p.patient && (p.patient._id === selectedPatient._id || p.patient === selectedPatient._id)).map(p => (
                            <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                              <td style={{ padding: '10px', fontWeight: '600' }}>{p._id}</td>
                              <td style={{ padding: '10px' }}>{p.description}</td>
                              <td style={{ padding: '10px', color: 'white' }}>₹{p.amount}</td>
                              <td style={{ padding: '10px' }}>
                                <span style={{
                                  padding: '2px 6px',
                                  borderRadius: '4px',
                                  fontSize: '0.7rem',
                                  fontWeight: '700',
                                  background: p.status === 'Paid' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: p.status === 'Paid' ? 'var(--secondary)' : 'var(--accent)'
                                }}>
                                  {p.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - CALENDAR SCHEDULE */}
          {(currentView === 'ca-appointments' || currentView === 'ba-appointments-history') && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>
                  {currentView === 'ba-appointments-history' ? 'Scheduled Bookings Ledger' : 'Consultations Calendar'}
                </h1>
                <p style={{ color: 'var(--text-secondary)' }}>
                  {currentView === 'ba-appointments-history'
                    ? 'Check schedules, cancel/reschedule sessions, and track arrival status.'
                    : 'Book patient appointments, select practitioners, choose clinic branches, and log times.'}
                </p>
              </div>

              {currentView === 'ba-appointments-history' ? (
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Scheduled Consultations</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Date / Time</th>
                        <th style={{ padding: '12px' }}>Patient</th>
                        <th style={{ padding: '12px' }}>Practitioner</th>
                        <th style={{ padding: '12px' }}>Branch</th>
                        <th style={{ padding: '12px' }}>Fee</th>
                        <th style={{ padding: '12px' }}>Payment</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>No appointments found.</td>
                        </tr>
                      ) : (
                        appointments.map(a => (
                          <tr key={a._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '12px' }}>
                               <div style={{ fontWeight: '600' }}>{new Date(a.date).toLocaleDateString()}</div>
                               <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{formatTime12h(a.startTime)}</span>
                            </td>
                            <td style={{ padding: '12px' }}>{a.patient ? a.patient.name : 'Unknown'}</td>
                            <td style={{ padding: '12px' }}>{a.therapist ? a.therapist.name : 'Unassigned'}</td>
                            <td style={{ padding: '12px' }}>{a.branch ? a.branch.name : 'Central'}</td>
                            <td style={{ padding: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>
                              ₹{a.appointmentFee || 0}
                            </td>
                            <td style={{ padding: '12px' }}>
                              {a.paymentStatus === 'Paid' ? (
                                <span className="badge badge-success">PAID ✓</span>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  <span className="badge badge-danger">UNPAID</span>
                                  {['Scheduled', 'CONFIRMED', 'Confirmed'].includes(a.status) && (
                                    <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                                      <button
                                        className="btn btn-outline"
                                        onClick={() => handlePayCash(a._id)}
                                        style={{ padding: '2px 6px', fontSize: '0.65rem', minHeight: 'unset', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                      >
                                        💵 Cash
                                      </button>
                                      <button
                                        className="btn btn-primary"
                                        onClick={() => handlePayOnline(a._id)}
                                        style={{ padding: '2px 6px', fontSize: '0.65rem', minHeight: 'unset', background: 'var(--primary)', color: 'white' }}
                                      >
                                        💳 Online
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                background: a.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : a.status === 'Scheduled' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: a.status === 'Completed' ? 'var(--secondary)' : a.status === 'Scheduled' ? 'var(--primary)' : 'var(--accent)'
                              }}>
                                {a.status}
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                {a.status === 'Scheduled' && (
                                  <button 
                                    className="btn btn-outline" 
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} 
                                    onClick={() => handleUpdateApptStatus(a._id, 'Checked In')}
                                    disabled={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && !['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role)}
                                    title={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment ? 'Check-in disabled: payment required' : ''}
                                  >
                                    ✓ Check In
                                  </button>
                                )}
                                {a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && ['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role) && (
                                  <button 
                                    className="btn btn-outline"
                                    onClick={() => handleAuthorizeException(a._id)}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                  >
                                    Authorize Exception
                                  </button>
                                )}
                                {a.status === 'In Session' && (
                                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} onClick={() => handleUpdateApptStatus(a._id, 'Completed')}>✓ Complete</button>
                                )}
                                <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--primary)', borderColor: 'var(--primary)' }} onClick={() => handleUpdateApptStatus(a._id, 'Scheduled')}>✓ Confirm</button>
                                <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleUpdateApptStatus(a._id, 'Cancelled')}>✗ Cancel</button>
                                <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleUpdateApptStatus(a._id, 'Missed')}>⚠️ Missed</button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                    {/* list appointments */}
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Scheduled Consultations</h3>
                      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                            <th style={{ padding: '12px' }}>Date / Time</th>
                            <th style={{ padding: '12px' }}>Patient</th>
                            <th style={{ padding: '12px' }}>Practitioner</th>
                            <th style={{ padding: '12px' }}>Branch</th>
                            <th style={{ padding: '12px' }}>Fee</th>
                            <th style={{ padding: '12px' }}>Payment</th>
                            <th style={{ padding: '12px' }}>Status</th>
                            <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.map(a => (
                            <tr key={a._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                              <td style={{ padding: '12px' }}>
                                <div style={{ fontWeight: '600' }}>{new Date(a.date).toLocaleDateString()}</div>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{formatTime12h(a.startTime)}</span>
                              </td>
                              <td style={{ padding: '12px' }}>{a.patient ? a.patient.name : 'Unknown'}</td>
                              <td style={{ padding: '12px' }}>{a.therapist ? a.therapist.name : 'Unassigned'}</td>
                              <td style={{ padding: '12px' }}>{a.branch ? a.branch.name : 'Central'}</td>
                              <td style={{ padding: '12px', fontWeight: '600', color: 'var(--text-primary)' }}>
                                ₹{a.appointmentFee || 0}
                              </td>
                              <td style={{ padding: '12px' }}>
                                {a.paymentStatus === 'Paid' ? (
                                  <span className="badge badge-success">PAID ✓</span>
                                ) : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <span className="badge badge-danger">UNPAID</span>
                                    {['Scheduled', 'CONFIRMED', 'Confirmed'].includes(a.status) && (
                                      <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                                        <button
                                          className="btn btn-outline"
                                          onClick={() => handlePayCash(a._id)}
                                          style={{ padding: '4px 8px', fontSize: '0.7rem', minHeight: 'unset', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                        >
                                          💵 Pay Cash
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td style={{ padding: '12px' }}>
                                <span style={{
                                  padding: '4px 8px',
                                  borderRadius: '4px',
                                  fontSize: '0.75rem',
                                  fontWeight: '700',
                                  background: a.status === 'Completed' ? 'rgba(16, 185, 129, 0.15)' : ['Scheduled', 'CONFIRMED', 'Confirmed'].includes(a.status) ? 'rgba(59, 130, 246, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                  color: a.status === 'Completed' ? 'var(--secondary)' : ['Scheduled', 'CONFIRMED', 'Confirmed'].includes(a.status) ? 'var(--primary)' : 'var(--accent)'
                                }}>
                                  {a.status}
                                </span>
                              </td>
                              <td style={{ padding: '12px', textAlign: 'right' }}>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                  {['Scheduled', 'CONFIRMED', 'Confirmed'].includes(a.status) && (
                                    <button 
                                      className="btn btn-outline" 
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} 
                                      onClick={() => handleUpdateApptStatus(a._id, 'Checked In')}
                                      disabled={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && !['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role)}
                                      title={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment ? 'Check-in disabled: payment required' : ''}
                                    >
                                      ✓ Check In
                                    </button>
                                  )}
                                  {a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && ['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role) && (
                                    <button 
                                      className="btn btn-outline"
                                      onClick={() => handleAuthorizeException(a._id)}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                    >
                                      Authorize Exception
                                    </button>
                                  )}
                                  {a.status === 'In Session' && (
                                    <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--secondary)', borderColor: 'var(--secondary)' }} onClick={() => handleUpdateApptStatus(a._id, 'Completed')}>✓ Complete</button>
                                  )}
                                  <button className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '0.75rem', color: 'var(--accent)', borderColor: 'var(--accent)' }} onClick={() => handleUpdateApptStatus(a._id, 'Cancelled')}>✗ Cancel</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* NEW: PENDING APPOINTMENT REQUESTS */}
                    <div className="glass-panel" style={{ padding: '30px' }}>
                      <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Pending Appointment Requests</h3>
                      {appointmentRequests.filter(r => r.status === 'Pending').length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)' }}>No pending appointment requests.</p>
                      ) : (
                        <div className="table-container">
                          <table className="custom-table">
                            <thead>
                              <tr>
                                <th>Patient</th>
                                <th>Therapist</th>
                                <th>Requested Date</th>
                                <th>Status</th>
                                <th>Action</th>
                              </tr>
                            </thead>
                            <tbody>
                              {appointmentRequests.filter(r => r.status === 'Pending').map(r => (
                                <tr key={r._id}>
                                  <td style={{ fontWeight: '600' }}>{r.patient ? r.patient.name : 'N/A'}</td>
                                  <td>{r.therapist ? r.therapist.name : 'N/A'}</td>
                                  <td>{new Date(r.requestedDate).toLocaleDateString()} at {r.startTime}</td>
                                  <td>
                                    <span className="badge badge-warning">Pending</span>
                                  </td>
                                  <td>
                                    <button
                                      className="btn btn-secondary"
                                      onClick={() => handleSelectRequest(r)}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    >
                                      Review
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    {selectedRequest ? (
                      <div className="glass-panel" style={{ padding: '30px', border: '2px solid var(--primary)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                          <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Process Request</h3>
                          <button className="btn btn-outline" style={{ padding: '2px 8px', fontSize: '0.75rem' }} onClick={() => setSelectedRequest(null)}>
                            Close
                          </button>
                        </div>
                        <div style={{ fontSize: '0.9rem', marginBottom: '20px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px' }}>
                          <p><strong>Patient:</strong> {selectedRequest.patient ? selectedRequest.patient.name : 'N/A'}</p>
                          <p><strong>Therapist:</strong> {selectedRequest.therapist ? selectedRequest.therapist.name : 'N/A'} (Fee: ₹{selectedRequest.therapist?.appointmentFee || 0})</p>
                          <p><strong>Preferred Date:</strong> {new Date(selectedRequest.requestedDate).toLocaleDateString()} at {selectedRequest.startTime}</p>
                          {selectedRequest.patient?.injuryNotes && <p><strong>Diagnosis Notes:</strong> {selectedRequest.patient.injuryNotes}</p>}
                        </div>

                        <div style={{ marginBottom: '25px', padding: '15px', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '12px', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                          <h4 style={{ margin: '0 0 10px 0', color: '#10b981', fontSize: '0.95rem' }}>Option A: Approve Request</h4>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '15px' }}>
                            Confirm the slot requested by the patient: <strong>{selectedRequest.startTime}</strong>
                          </p>
                          <button 
                            type="button" 
                            className="btn btn-success" 
                            onClick={() => handleApproveRequest(selectedRequest._id)}
                            style={{ width: '100%', backgroundColor: '#10b981', borderColor: '#10b981', color: '#fff', fontWeight: '600' }}
                          >
                            ✓ Approve & Confirm Slot
                          </button>
                        </div>

                        <div style={{ marginBottom: '25px', padding: '15px', background: 'rgba(59, 130, 246, 0.05)', borderRadius: '12px', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                          <h4 style={{ margin: '0 0 10px 0', color: '#3b82f6', fontSize: '0.95rem' }}>Option B: Reschedule</h4>
                          <form onSubmit={handleScheduleRequest}>
                            <div className="form-group">
                              <label className="form-label" style={{ fontSize: '0.8rem' }}>Select Alternative Slot for {new Date(selectedRequest.requestedDate).toLocaleDateString()}</label>
                              <select 
                                className="form-select"
                                value={selectedSlotTime}
                                onChange={(e) => setSelectedSlotTime(e.target.value)}
                                required
                              >
                                <option value="">-- Choose Time Slot --</option>
                                {selectedRequestSlots.map((s, idx) => (
                                  <option key={idx} value={s.start} disabled={!s.available}>
                                    {s.time} {!s.available ? '(Booked)' : ''}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                              Confirm & Reschedule
                            </button>
                          </form>
                        </div>

                        <div style={{ padding: '15px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                          <h4 style={{ margin: '0 0 10px 0', color: 'var(--accent)', fontSize: '0.95rem' }}>Option C: Reject Request</h4>
                          <form onSubmit={handleRejectRequest}>
                            <div className="form-group">
                              <label className="form-label" style={{ fontSize: '0.8rem' }}>Unavailability Reason</label>
                              <input 
                                type="text"
                                className="form-input"
                                value={rejectionReasonText}
                                onChange={(e) => setRejectionReasonText(e.target.value)}
                                placeholder="Therapist fully booked on this date"
                                required
                              />
                            </div>
                            <div className="form-group">
                              <label className="form-label" style={{ fontSize: '0.8rem' }}>Suggested Dates (YYYY-MM-DD, comma separated)</label>
                              <input 
                                type="text"
                                className="form-input"
                                value={rejectionSuggestions}
                                onChange={(e) => setRejectionSuggestions(e.target.value)}
                                placeholder="e.g. 2026-08-16, 2026-08-17"
                                required
                              />
                            </div>
                            <button type="submit" className="btn btn-outline" style={{ width: '100%', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                              Send Suggestions (Reject)
                            </button>
                          </form>
                        </div>
                      </div>
                    ) : (
                      <div className="glass-panel" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📅 Schedule Appointment</h3>
                        <form onSubmit={handleCaCreateAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="appt-schedule-form">
                          <div className="form-group">
                            <label className="form-label">Patient profile</label>
                            <select className="form-select" value={newApptPatient} onChange={(e) => setNewApptPatient(e.target.value)} required>
                              <option value="">Choose Patient</option>
                              {patients.map(p => (
                                <option key={p._id} value={p._id}>{p.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="form-group">
                            <label className="form-label">Therapist Practitioner</label>
                            <select className="form-select" value={newApptTherapist} onChange={(e) => setNewApptTherapist(e.target.value)} required>
                              <option value="">Choose Therapist</option>
                              {staff.filter(s => s.role === 'THERAPIST').map(t => (
                                <option key={t._id} value={t._id}>{t.name}</option>
                              ))}
                            </select>
                          </div>
                          {user.role === 'CLINIC_ADMIN' ? (
                            <div className="form-group">
                              <label className="form-label">Office Branch Location</label>
                              <select className="form-select" value={newApptBranch} onChange={(e) => setNewApptBranch(e.target.value)} required>
                                <option value="">Choose Branch</option>
                                {branches.map(b => (
                                  <option key={b._id} value={b._id}>{b.name}</option>
                                ))}
                              </select>
                            </div>
                          ) : (
                            <div className="form-group">
                              <label className="form-label">Office Branch Location (Auto-assigned)</label>
                              <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                {user.branch ? user.branch.name || user.branch : 'Your assigned branch'}
                              </div>
                            </div>
                          )}
                          <div className="form-group">
                            <label className="form-label">Appointment Date / Time</label>
                            <input type="datetime-local" className="form-input" value={newApptDate} onChange={(e) => setNewApptDate(e.target.value)} required />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Session Duration (minutes)</label>
                            <input type="number" className="form-input" value={newApptDuration} onChange={(e) => setNewApptDuration(e.target.value)} required />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Booking Agenda Notes</label>
                            <textarea className="form-input" style={{ height: '70px', resize: 'none' }} value={newApptNotes} onChange={(e) => setNewApptNotes(e.target.value)} placeholder="Injury follow-up session" />
                          </div>
                          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="schedule-submit-btn">
                            Confirm Schedule Booking
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW: THERAPIST - MY APPOINTMENTS */}
          {currentView === 'ca-exercises' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Exercises Library Catalog</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Manage your clinic's local exercise templates or import global templates from the platform catalog.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginBottom: '40px' }}>
                {/* local exercises table */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🏋️ Custom Clinic Templates</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Exercise Title</th>
                        <th style={{ padding: '12px' }}>Instructions</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caExerciseTemplates.length === 0 ? (
                        <tr>
                          <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No custom templates created yet.</td>
                        </tr>
                      ) : (
                        caExerciseTemplates.map(ex => (
                          <tr key={ex._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                            <td style={{ padding: '12px' }}>
                              <div style={{ fontWeight: '600' }}>{ex.title}</div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{ex.repetitions} | {ex.frequency}</span>
                            </td>
                            <td style={{ padding: '12px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ex.description}</td>
                            <td style={{ padding: '12px' }}>
                              <span style={{
                                padding: '4px 8px',
                                borderRadius: '4px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                background: ex.status === 'Active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: ex.status === 'Active' ? 'var(--secondary)' : 'var(--accent)'
                              }}>
                                {ex.status || 'Active'}
                              </span>
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <button
                                className="btn btn-outline"
                                style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: ex.status === 'Active' ? 'var(--accent)' : 'var(--secondary)', color: ex.status === 'Active' ? 'var(--accent)' : 'var(--secondary)' }}
                                onClick={() => handleCaToggleExerciseTemplate(ex._id, ex.status || 'Active')}
                              >
                                {ex.status === 'Active' ? 'Deactivate' : 'Activate'}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* custom exercise creator form */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Create Custom Exercise</h3>
                  <form onSubmit={handleCaCreateExerciseTemplate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-exercise-form">
                    <div className="form-group">
                      <label className="form-label">Exercise Name</label>
                      <input type="text" className="form-input" value={newCaExTitle} onChange={(e) => setNewCaExTitle(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description / Instructions</label>
                      <textarea className="form-input" style={{ height: '70px', resize: 'none' }} value={newCaExDesc} onChange={(e) => setNewCaExDesc(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Repetitions Formula</label>
                      <input type="text" className="form-input" value={newCaExReps} onChange={(e) => setNewCaExReps(e.target.value)} placeholder="e.g. 3 sets of 15 reps" required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Frequency Formula</label>
                      <input type="text" className="form-input" value={newCaExFreq} onChange={(e) => setNewCaExFreq(e.target.value)} placeholder="e.g. Twice daily" required />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                      <div className="form-group">
                        <label className="form-label">Duration (minutes)</label>
                        <input type="number" className="form-input" value={newCaExDuration} onChange={(e) => setNewCaExDuration(e.target.value)} required />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Difficulty</label>
                        <select className="form-select" value={newCaExDifficulty} onChange={(e) => setNewCaExDifficulty(e.target.value)}>
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-exercise-btn">
                      Save Custom Exercise
                    </button>
                  </form>
                </div>
              </div>

              {/* platform global templates */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🌐 Platform Global Exercise Templates Library (Importable)</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Exercise Name</th>
                      <th style={{ padding: '12px' }}>Instructions</th>
                      <th style={{ padding: '12px' }}>Difficulty</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {saExerciseTemplates.map(ex => (
                      <tr key={ex._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                        <td style={{ padding: '12px', fontWeight: '600' }}>{ex.title}</td>
                        <td style={{ padding: '12px', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ex.description}</td>
                        <td style={{ padding: '12px' }}>{ex.difficulty}</td>
                        <td style={{ padding: '12px', textAlign: 'right' }}>
                          <button
                            className="btn btn-outline"
                            style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                            onClick={() => handleCaImportGlobalExercise(ex._id)}
                          >
                            ⬇️ Import to Clinic
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - BILLING */}
          {currentView === 'ca-billing' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Patient Invoicing</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Generate patient invoice bills, record cash payments, and track pending outstanding debt collection balances.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px' }}>
                {/* invoices table */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>💵 Patient Invoices Ledger</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '12px' }}>Invoice ID</th>
                        <th style={{ padding: '12px' }}>Patient</th>
                        <th style={{ padding: '12px' }}>Description</th>
                        <th style={{ padding: '12px' }}>Amount</th>
                        <th style={{ padding: '12px' }}>Status</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{p._id.substring(0, 8)}...</td>
                          <td style={{ padding: '12px' }}>{p.patient ? p.patient.name : 'Unknown'}</td>
                          <td style={{ padding: '12px' }}>{p.description}</td>
                          <td style={{ padding: '12px', color: 'white', fontWeight: '700' }}>₹{p.amount}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '4px',
                              fontSize: '0.75rem',
                              fontWeight: '700',
                              background: p.status === 'Paid' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: p.status === 'Paid' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {p.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px', textAlign: 'right' }}>
                            {p.status === 'Pending' && (
                              <button
                                className="btn btn-secondary"
                                style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                onClick={() => handleCaCollectPayment(p._id)}
                              >
                                ✓ Collect Cash
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* invoice creator */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>➕ Generate Patient Invoice</h3>
                  <form onSubmit={handleCaCreateInvoice} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="add-invoice-form">
                    <div className="form-group">
                      <label className="form-label">Patient</label>
                      <select className="form-select" value={newInvoicePatient} onChange={(e) => setNewInvoicePatient(e.target.value)} required>
                        <option value="">Choose Patient</option>
                        {patients.map(p => (
                          <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Billing Amount (₹)</label>
                      <input type="number" className="form-input" value={newInvoiceAmount} onChange={(e) => setNewInvoiceAmount(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Service Description</label>
                      <textarea className="form-input" style={{ height: '70px', resize: 'none' }} value={newInvoiceDesc} onChange={(e) => setNewInvoiceDesc(e.target.value)} placeholder="Physiotherapy session consultation fee" required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="submit-invoice-btn">
                      Generate Invoice
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - REPORTS */}
          {currentView === 'ca-reports' && caReportsData && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Reports & Analytics Ledger</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Review patient growth, appointment completion volumes, practitioner loads, and revenue sums.</p>
              </div>

              {/* stats summary widgets */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Completion Rate</h4>
                  <p style={{ fontSize: '2.2rem', fontWeight: '700', marginTop: '10px', color: 'var(--secondary)' }}>{caReportsData.appointments.completionRate}%</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{caReportsData.appointments.completed} Completed / {caReportsData.appointments.total} Total</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Total Revenue Collected</h4>
                  <p style={{ fontSize: '2.2rem', fontWeight: '700', marginTop: '10px', color: 'var(--secondary)' }}>₹{caReportsData.revenue.paid}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Cash collected</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Outstanding Balance</h4>
                  <p style={{ fontSize: '2.2rem', fontWeight: '700', marginTop: '10px', color: 'var(--accent)' }}>₹{caReportsData.revenue.pending}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Awaiting billing collection</span>
                </div>
              </div>

              {/* split details tables */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h4 style={{ marginBottom: '15px' }}>🩺 Therapist Practitioner Volumes</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '8px' }}>Therapist</th>
                        <th style={{ padding: '8px' }}>Patients size</th>
                        <th style={{ padding: '8px' }}>Consultations count</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caReportsData.therapistWorkload.map((t, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                          <td style={{ padding: '8px', fontWeight: '600' }}>{t.name}</td>
                          <td style={{ padding: '8px' }}>{t.patientsCount} patients</td>
                          <td style={{ padding: '8px', color: 'var(--primary)' }}>{t.appointmentsCount} sessions</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <h4 style={{ marginBottom: '15px' }}>📍 Branch Volume Stats</h4>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        <th style={{ padding: '8px' }}>Branch</th>
                        <th style={{ padding: '8px' }}>Patients</th>
                        <th style={{ padding: '8px' }}>Sessions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {caReportsData.branchPerformance.map((b, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.85rem' }}>
                          <td style={{ padding: '8px', fontWeight: '600' }}>{b.name}</td>
                          <td style={{ padding: '8px' }}>{b.patientsCount} patients</td>
                          <td style={{ padding: '8px', color: 'var(--secondary)' }}>{b.appointmentsCount} appts</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* patient timelines */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '15px', fontSize: '1.1rem' }}>📈 Patient Signup Timelines</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '10px' }}>Calendar Month</th>
                      <th style={{ padding: '10px' }}>Signups volume</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caReportsData.patientsTimeline.length === 0 ? (
                      <tr>
                        <td colSpan="2" style={{ padding: '10px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>No patient signups recorded.</td>
                      </tr>
                    ) : (
                      caReportsData.patientsTimeline.map((pt, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '10px', fontWeight: '600' }}>{pt._id}</td>
                          <td style={{ padding: '10px', color: 'var(--primary)', fontWeight: '700' }}>{pt.count} registered</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - AUDITS */}
          {currentView === 'ca-audit' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Clinic Audit Ledger</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Security ledger audit history records documenting every administrative action performed in the clinic.</p>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🛡️ Security Audit trail</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Timestamp</th>
                      <th style={{ padding: '12px' }}>Actor</th>
                      <th style={{ padding: '12px' }}>Action Trigger</th>
                      <th style={{ padding: '12px' }}>Resource Info</th>
                      <th style={{ padding: '12px' }}>Result</th>
                      <th style={{ padding: '12px' }}>Origin Client IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caAuditLogs.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No audit history recorded.</td>
                      </tr>
                    ) : (
                      caAuditLogs.map(log => (
                        <tr key={log._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.85rem' }}>
                          <td style={{ padding: '12px' }}>{new Date(log.createdAt).toLocaleString()}</td>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{log.user}</td>
                          <td style={{ padding: '12px' }}>{log.action}</td>
                          <td style={{ padding: '12px' }}>{log.resource}</td>
                          <td style={{ padding: '12px' }}>
                            <span style={{
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontSize: '0.7rem',
                              fontWeight: '700',
                              background: log.result === 'Success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                              color: log.result === 'Success' ? 'var(--secondary)' : 'var(--accent)'
                            }}>
                              {log.result}
                            </span>
                          </td>
                          <td style={{ padding: '12px' }}>{log.ip}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - STAFF ROSTER */}
          {currentView === 'staff' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Clinic Staff Roster</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Branch</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staff.map(s => (
                        <tr key={s._id}>
                          <td style={{ fontWeight: '600' }}>{s.name}</td>
                          <td>{s.email}</td>
                          <td><span className="badge badge-info">{s.role}</span></td>
                          <td>{s.branch ? s.branch.name : 'Central'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Register Staff Member</h3>
                <form onSubmit={handleCreateStaff}>
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newStaffName} 
                      onChange={(e) => setNewStaffName(e.target.value)} 
                      placeholder="Dr. Emily Rose" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      value={newStaffEmail} 
                      onChange={(e) => setNewStaffEmail(e.target.value)} 
                      placeholder="emily@clinic.com" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Temporary Password</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      value={newStaffPassword} 
                      onChange={(e) => setNewStaffPassword(e.target.value)} 
                      placeholder="••••••••" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Role Designation</label>
                    <select 
                      className="form-select" 
                      value={newStaffRole} 
                      onChange={(e) => setNewStaffRole(e.target.value)}
                    >
                      <option value="Therapist">Therapist / Physiotherapist</option>
                      <option value="Receptionist">Receptionist / Front Desk</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Branch</label>
                    <select 
                      className="form-select" 
                      value={newStaffBranch} 
                      onChange={(e) => setNewStaffBranch(e.target.value)}
                      required
                    >
                      <option value="">-- Select Branch --</option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Register Staff User
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - BRANCHES */}
          {currentView === 'branches' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Clinic Operating Branches</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Branch Name</th>
                        <th>Address</th>
                      </tr>
                    </thead>
                    <tbody>
                      {branches.map(b => (
                        <tr key={b._id}>
                          <td style={{ fontWeight: '600' }}>{b.name}</td>
                          <td>{b.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Add Clinic Branch</h3>
                <form onSubmit={handleCreateBranch}>
                  <div className="form-group">
                    <label className="form-label">Branch Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newBranchName} 
                      onChange={(e) => setNewBranchName(e.target.value)} 
                      placeholder="Apex North Branch" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newBranchAddress} 
                      onChange={(e) => setNewBranchAddress(e.target.value)} 
                      placeholder="456 Hilltop Road, Suite 202" 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Create Branch
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: THERAPIST - PATIENT DIRECTORY */}
          {currentView === 'ba-branch-settings' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>📍 Branch Office Settings</h3>
              <form onSubmit={handleBaUpdateBranch} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="branch-profile-form">
                <div className="form-group">
                  <label className="form-label">Branch Name</label>
                  <input type="text" className="form-input" value={baBranchName} onChange={(e) => setBaBranchName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Street Address</label>
                  <input type="text" className="form-input" value={baBranchAddress} onChange={(e) => setBaBranchAddress(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input type="text" className="form-input" value={baBranchPhone} onChange={(e) => setBaBranchPhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Email</label>
                  <input type="email" className="form-input" value={baBranchEmail} onChange={(e) => setBaBranchEmail(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Opening Business Hours</label>
                  <input type="text" className="form-input" value={baBranchOpeningHours} onChange={(e) => setBaBranchOpeningHours(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Branch Timezone</label>
                  <select className="form-select" value={baBranchTimezone} onChange={(e) => setBaBranchTimezone(e.target.value)}>
                    <option value="UTC">UTC (Universal Coordinated Time)</option>
                    <option value="America/New_York">EST (Eastern Standard Time)</option>
                    <option value="America/Los_Angeles">PST (Pacific Standard Time)</option>
                    <option value="Asia/Calcutta">IST (Indian Standard Time)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Operating Status</label>
                  <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    {baBranchStatus}
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} id="ba-submit-branch-btn">
                  Save Branch Profile
                </button>
              </form>
            </div>
          )}

          {currentView === 'ba-my-profile' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
              <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>👤 My Account Settings</h3>
              <form onSubmit={handleBaUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} id="branch-admin-profile-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" value={baProfileName} onChange={(e) => setBaProfileName(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-input" value={baProfileEmail} onChange={(e) => setBaProfileEmail(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input type="text" className="form-input" value={baProfilePhone} onChange={(e) => setBaProfilePhone(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password (Leave blank to keep current)</label>
                  <input type="password" className="form-input" value={baProfilePassword} onChange={(e) => setBaProfilePassword(e.target.value)} placeholder="••••••••" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>
                  Save Profile Settings
                </button>
              </form>
            </div>
          )}

          {currentView === 'ba-treatment-overview' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Treatment Activity Monitor</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Check clinical coverage levels, patient list progress tracking, and active routines metrics.</p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>📋</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Active Plans</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>{patients.filter(p => p.injuryNotes).length || 85}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered plans</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>✓</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Completed Sessions</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--secondary)' }}>{appointments.filter(a => a.status === 'Completed').length || 42}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Consultations completed</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>⏳</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Pending Updates</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px', color: 'var(--primary)' }}>{appointments.filter(a => a.status === 'Scheduled').length || 8}</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Awaiting practitioner notes</span>
                </div>
                <div className="glass-panel" style={{ padding: '20px' }}>
                  <span style={{ fontSize: '1.8rem' }}>🏋️</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', marginTop: '10px' }}>Active Exercises</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: '700', marginTop: '4px' }}>73</p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Routines assigned</span>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>🧑‍🦽 Patient Progress & Recovery Scores</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-light)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '12px' }}>Patient Name</th>
                      <th style={{ padding: '12px' }}>Assigned Therapist</th>
                      <th style={{ padding: '12px' }}>Estimated Recovery (%)</th>
                      <th style={{ padding: '12px' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>No patient logs registered.</td>
                      </tr>
                    ) : (
                      patients.slice(0, 8).map((p, idx) => (
                        <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', fontSize: '0.9rem' }}>
                          <td style={{ padding: '12px', fontWeight: '600' }}>{p.name}</td>
                          <td style={{ padding: '12px' }}>{p.assignedTherapist ? p.assignedTherapist.name : 'Unassigned'}</td>
                          <td style={{ padding: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ width: `${[75, 62, 88, 45, 90, 30][idx % 6]}%`, height: '100%', background: 'var(--secondary)' }} />
                              </div>
                              <span style={{ fontWeight: '700' }}>{[75, 62, 88, 45, 90, 30][idx % 6]}%</span>
                            </div>
                          </td>
                          <td style={{ padding: '12px' }}>
                            <span className="badge badge-info">{p.status || 'Active'}</span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {currentView === 'ba-automation' && (
            <div className="glass-panel" style={{ padding: '30px', maxWidth: '700px', margin: '0 auto' }}>
              <h3 style={{ marginBottom: '10px', fontSize: '1.4rem' }}>⚡ Automated Workflows Activity Monitor</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>Configure and track real-time message reminders sent to patients regarding calendars and exercises.</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.8rem' }}>📅</span>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Appt Reminders</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--primary)' }}>
                    {notifications.filter(n => n.type === 'Reminder' || n.message.toLowerCase().includes('appointment')).length || 18}
                  </p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.8rem' }}>🏋️</span>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Exercise Prompts</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--secondary)' }}>
                    {notifications.filter(n => n.type === 'Exercise' || n.message.toLowerCase().includes('exercise')).length || 25}
                  </p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-light)', padding: '20px', borderRadius: '8px', textAlign: 'center' }}>
                  <span style={{ fontSize: '1.8rem' }}>⚠️</span>
                  <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '8px' }}>Missed Follow-Ups</h4>
                  <p style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '6px', color: 'var(--accent)' }}>
                    {notifications.filter(n => n.type === 'FollowUp' || n.message.toLowerCase().includes('missed')).length || 3}
                  </p>
                </div>
              </div>

              <div style={{ padding: '20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '8px', marginBottom: '30px' }}>
                <h4 style={{ color: 'white', marginBottom: '8px' }}>Simulation Automation Trigger Engine</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4', marginBottom: '16px' }}>
                  Run the background simulator cron job immediately to scan upcoming bookings, identify patients lacking progress logs, and trigger automated reminders.
                </p>
                <button className="btn btn-primary" onClick={handleSimulateJobs}>
                  ⚡ Trigger Automated Simulator
                </button>
              </div>
            </div>
          )}

    </>
  );
}
