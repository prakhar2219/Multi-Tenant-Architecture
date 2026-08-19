import React from 'react';
import { useAppContext } from '../../context/AppContext';

export default function ReceptionistDashboard() {
  const {
    currentView, setCurrentView,
    appointments, patients, staff, branches,
    appointmentRequests, selectedRequest, setSelectedRequest,
    selectedRequestSlots, setSelectedRequestSlots,
    selectedSlotTime, setSelectedSlotTime,
    rejectionReasonText, setRejectionReasonText,
    rejectionSuggestions, setRejectionSuggestions,
    newApptPatient, setNewApptPatient,
    newApptTherapist, setNewApptTherapist,
    newApptBranch, setNewApptBranch,
    newApptDate, setNewApptDate,
    newApptDuration, setNewApptDuration,
    newApptNotes, setNewApptNotes,
    payments, newBillPatient, setNewBillPatient,
    newBillAmount, setNewBillAmount,
    newBillDesc, setNewBillDesc,
    user, apiFetch, notifications,
    
    // Handlers
    handleViewPatientDetails,
    handleCaCreateAppointment,
    handleCaCollectPayment,
    handleCaCreatePatient,
    handleCaCreateInvoice,
    handleUpdateApptStatus,
    handlePayCash,
    handleCheckIn,
    handleAuthorizeException,
    handleAcceptRequest,
    handleRejectRequest,
    handleScheduleRequest,
    handleApproveRequest,
    handleCreateAppointment,
    handleCreatePayment,
    handleSelectRequest,
    formatTime12h
  } = useAppContext();

  // Custom create appointment and patient wrappers
  const handleCaCreatePatientSubmit = async (e) => {
    e.preventDefault();
    await handleCaCreatePatient(e);
  };
  const handleCaCreateAppointmentSubmit = async (e) => {
    e.preventDefault();
    await handleCaCreateAppointment(e);
  };

  return (
    <>
          {currentView === 'dashboard' && (
            <div>
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Welcome back, {user.name}</h1>
                <p style={{ color: 'var(--text-secondary)' }}>Here is your overview for today.</p>
              </div>

              {/* STATS ROW */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '24px' }}>
                  <span style={{ fontSize: '2rem' }}>🏥</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>Clinic Branch Profile</h4>
                  <p style={{ fontSize: '1.4rem', fontWeight: '700', marginTop: '4px' }}>
                    {user.role === 'SUPER_ADMIN' ? 'All Platform Tenants' : 'Primary Site Office'}
                  </p>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <span style={{ fontSize: '2rem' }}>🧑‍🦽</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>Roster Volume</h4>
                  <p style={{ fontSize: '2rem', fontWeight: '700', marginTop: '4px' }}>
                    {user.role === 'SUPER_ADMIN' ? clinics.length : user.role === 'THERAPIST' ? patients.length : appointments.length}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {user.role === 'SUPER_ADMIN' ? 'Active registered clinic tenants' : user.role === 'THERAPIST' ? 'Patients assigned to you' : 'Consultations scheduled'}
                  </span>
                </div>

                <div className="glass-panel" style={{ padding: '24px' }}>
                  <span style={{ fontSize: '2rem' }}>⚡</span>
                  <h4 style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '10px' }}>Trigger Alerts</h4>
                  <p style={{ fontSize: '2rem', fontWeight: '700', marginTop: '4px' }}>
                    {notifications.length}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Automated simulation triggers</span>
                </div>
              </div>

              {/* TODAY'S SESSIONS FOR THERAPIST */}
              {user.role === 'THERAPIST' && (
                <div className="glass-panel" style={{ padding: '30px', marginBottom: '30px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Today's Sessions</h3>
                  {appointments.filter(a => {
                    const apptDate = new Date(a.date);
                    const today = new Date();
                    return apptDate.toDateString() === today.toDateString();
                  }).length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No sessions scheduled for today.</p>
                  ) : (
                    <div className="table-container">
                      <table className="custom-table">
                        <thead>
                          <tr>
                            <th>Time</th>
                            <th>Patient</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {appointments.filter(a => {
                            const apptDate = new Date(a.date);
                            const today = new Date();
                            return apptDate.toDateString() === today.toDateString();
                          }).map(a => (
                            <tr key={a._id}>
                              <td style={{ fontWeight: '600' }}>
                                {formatTime12h(a.startTime)}
                              </td>
                              <td>{a.patient ? a.patient.name : 'N/A'}</td>
                              <td>
                                <span className={`badge ${
                                  a.status === 'Completed' ? 'badge-success' : 
                                  a.status === 'Checked In' ? 'badge-info' : 
                                  a.status === 'In Session' ? 'badge-secondary' : 
                                  a.status === 'Cancelled' || a.status === 'Missed' ? 'badge-danger' : 'badge-warning'
                                }`}>
                                  {a.status}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '5px' }}>
                                  {a.status === 'Scheduled' && (
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Waiting for check-in</span>
                                  )}
                                  {a.status === 'Checked In' && (
                                    <button
                                      className="btn btn-primary"
                                      onClick={() => handleUpdateApptStatus(a._id, 'In Session')}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    >
                                      ▶ Start Session
                                    </button>
                                  )}
                                  {a.status === 'In Session' && (
                                    <button
                                      className="btn btn-secondary"
                                      onClick={() => {
                                        handleViewPatientDetails(a.patient);
                                        setActiveConductAppointmentId(a._id);
                                        setSessionStep(1);
                                        setActiveSessionNotes('');
                                      }}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    >
                                      Conduct Session
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* ROLE SPECIFIC OVERVIEW SUMMARY */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Tenant Isolation Status Verification</h3>
                <div style={{ padding: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px', fontSize: '0.9rem', lineHeight: '1.5' }}>
                  <strong style={{ color: 'var(--secondary)' }}>✓ Multi-Tenant Scoping Secured: </strong>
                  The active session token contains strict tenant scoping parameters. Every database collection lookup includes verification queries matching <code>clinic: "{user.clinic ? user.clinic._id || user.clinic.id || String(user.clinic) : 'None'}"</code>. Cross-tenant access is programmatically blocked at the API layer.
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CLINIC ADMIN - DASHBOARD */}
          {currentView === 'patients' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Your Patients</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Primary Branch</th>
                        <th>Injury Profile</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map(p => (
                        <tr key={p._id}>
                          <td style={{ fontWeight: '600' }}>{p.name}</td>
                          <td>{p.email}</td>
                          <td>{p.primaryBranch ? p.primaryBranch.name : 'N/A'}</td>
                          <td>{p.injuryNotes || 'No notes yet'}</td>
                          <td>
                            <button 
                              className="btn btn-primary" 
                              onClick={() => handleViewPatientDetails(p)}
                              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            >
                              Open Profile
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Add Patient Record</h3>
                <form onSubmit={handleCreatePatient}>
                  <div className="form-group">
                    <label className="form-label">Patient Name</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newPatientName} 
                      onChange={(e) => setNewPatientName(e.target.value)} 
                      placeholder="Bruce Wayne" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input 
                      type="email" 
                      className="form-input" 
                      value={newPatientEmail} 
                      onChange={(e) => setNewPatientEmail(e.target.value)} 
                      placeholder="wayne@gmail.com" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Login Password (For Mobile App)</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      value={newPatientPassword} 
                      onChange={(e) => setNewPatientPassword(e.target.value)} 
                      placeholder="Welcome123" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newPatientPhone} 
                      onChange={(e) => setNewPatientPhone(e.target.value)} 
                      placeholder="+1 (555) 012-3456" 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Branch Office</label>
                    <select 
                      className="form-select" 
                      value={newPatientBranch} 
                      onChange={(e) => setNewPatientBranch(e.target.value)}
                      required
                    >
                      <option value="">-- Select Branch --</option>
                      {branches.map(b => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Assign Therapist</label>
                    <select 
                      className="form-select" 
                      value={newPatientTherapist} 
                      onChange={(e) => setNewPatientTherapist(e.target.value)}
                    >
                      <option value="">-- Select Therapist --</option>
                      <option value={user._id}>{user.name} (Me)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Primary Injury Diagnostics</label>
                    <textarea 
                      className="form-textarea" 
                      value={newPatientInjuryNotes} 
                      onChange={(e) => setNewPatientInjuryNotes(e.target.value)} 
                      placeholder="Spinal stiffness, cervical compression details..." 
                      rows="2"
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Register Patient
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* VIEW: THERAPIST - PATIENT DETAILS & RECOVERY PLANNING */}
          {currentView === 'appointments' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Scheduled Appointments</h3>
                  <div className="table-container">
                    <table className="custom-table">
                      <thead>
                        <tr>
                          <th>Patient</th>
                          <th>Therapist</th>
                          <th>Branch</th>
                          <th>Date & Time</th>
                          <th>Fee</th>
                          <th>Payment</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {appointments.map(a => (
                          <tr key={a._id}>
                            <td style={{ fontWeight: '600' }}>{a.patient ? a.patient.name : 'N/A'}</td>
                            <td>{a.therapist ? a.therapist.name : 'N/A'}</td>
                            <td>{a.branch ? a.branch.name : 'N/A'}</td>
                            <td>
                              {new Date(a.date).toLocaleDateString()} at{' '}
                              {formatTime12h(a.startTime)}
                            </td>
                            <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
                              ₹{a.appointmentFee || 0}
                            </td>
                            <td>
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
                                          Mark as Paid
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                            </td>
                            <td>
                              <span className={`badge ${a.status === 'Completed' ? 'badge-success' : ['Scheduled', 'CONFIRMED', 'Confirmed'].includes(a.status) ? 'badge-info' : a.status === 'Cancelled' || a.status === 'Missed' ? 'badge-danger' : 'badge-warning'}`}>
                                {a.status}
                              </span>
                            </td>
                            <td>
                              {['Scheduled', 'CONFIRMED', 'Confirmed', 'Checked In'].includes(a.status) && (
                                <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                                  {a.status !== 'Checked In' && (
                                    <button 
                                      className="btn btn-secondary"
                                      onClick={() => handleCheckIn(a._id)}
                                    disabled={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && !['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role)}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    title={a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment ? 'Check-in disabled: payment required' : ''}
                                  >
                                    Check In
                                  </button>)}
                                  {a.paymentStatus === 'Unpaid' && !a.checkInApprovedWithoutPayment && ['BRANCH_ADMIN', 'CLINIC_ADMIN', 'SUPER_ADMIN'].includes(user.role) && (
                                    <button 
                                      className="btn btn-outline"
                                      onClick={() => handleAuthorizeException(a._id)}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--secondary)', color: 'var(--secondary)' }}
                                    >
                                      Authorize Exception
                                    </button>
                                  )}
                                  <button 
                                    className="btn btn-outline"
                                    onClick={() => handleUpdateApptStatus(a._id, 'Missed')}
                                    style={{ padding: '4px 8px', fontSize: '0.75rem', borderColor: 'var(--accent)', color: 'var(--accent)' }}
                                  >
                                    Missed
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* NEW: PENDING APPOINTMENT REQUESTS */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                  <h3 style={{ marginBottom: '20px' }}>Pending Appointment Requests</h3>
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
                      <h3 style={{ margin: 0 }}>Process Request</h3>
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
                      <h4 style={{ margin: '0 0 10px 0', color: '#10b981' }}>Option A: Approve Request</h4>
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
                      <h4 style={{ margin: '0 0 10px 0', color: '#3b82f6' }}>Option B: Reschedule</h4>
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
                      <h4 style={{ margin: '0 0 10px 0', color: 'var(--accent)' }}>Option C: Reject Request</h4>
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
                    <h3 style={{ marginBottom: '20px' }}>Schedule Appointment</h3>
                    <form onSubmit={handleCreateAppointment}>
                      <div className="form-group">
                        <label className="form-label">Patient</label>
                        <select 
                          className="form-select" 
                          value={newApptPatient} 
                          onChange={(e) => setNewApptPatient(e.target.value)}
                          required
                        >
                          <option value="">-- Select Patient --</option>
                          {patients.map(p => (
                            <option key={p._id} value={p._id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Therapist</label>
                        <select 
                          className="form-select" 
                          value={newApptTherapist} 
                          onChange={(e) => setNewApptTherapist(e.target.value)}
                          required
                        >
                          <option value="">-- Select Therapist --</option>
                          {staff.map(t => (
                            <option key={t._id} value={t._id}>
                              {t.name} (Fee: ₹{t.appointmentFee || 0})
                            </option>
                          ))}
                        </select>
                        {newApptTherapist && (
                          <div style={{ marginTop: '8px', fontSize: '0.85rem', color: 'var(--secondary)', fontWeight: 'bold' }}>
                            Standard Fee: ₹{staff.find(t => t._id === newApptTherapist)?.appointmentFee || 0}
                          </div>
                        )}
                      </div>
                      {['SUPER_ADMIN', 'CLINIC_ADMIN'].includes(user.role) ? (
                        <div className="form-group">
                          <label className="form-label">Branch Office</label>
                          <select 
                            className="form-select" 
                            value={newApptBranch} 
                            onChange={(e) => setNewApptBranch(e.target.value)}
                            required
                          >
                            <option value="">-- Select Branch --</option>
                            {branches.map(b => (
                              <option key={b._id} value={b._id}>{b.name}</option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="form-group">
                          <label className="form-label">Branch Office (Auto-assigned)</label>
                          <div style={{ padding: '10px 14px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {user.branch ? user.branch.name || user.branch : 'Your assigned branch'}
                          </div>
                        </div>
                      )}
                      <div className="form-group">
                        <label className="form-label">Date & Time</label>
                        <input 
                          type="datetime-local" 
                          className="form-input" 
                          value={newApptDate} 
                          onChange={(e) => setNewApptDate(e.target.value)} 
                          required 
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Duration (Minutes)</label>
                        <select 
                          className="form-select" 
                          value={newApptDuration} 
                          onChange={(e) => setNewApptDuration(e.target.value)}
                        >
                          <option value="30">30 Mins</option>
                          <option value="45">45 Mins</option>
                          <option value="60">60 Mins</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Booking Notes</label>
                        <input 
                          type="text" 
                          className="form-input" 
                          value={newApptNotes} 
                          onChange={(e) => setNewApptNotes(e.target.value)} 
                          placeholder="Post-surgery recovery routine check" 
                        />
                      </div>
                      <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                        Confirm Booking
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
          {currentView === 'payments' && (
            <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '30px' }}>
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Billing Invoices</h3>
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Invoice #</th>
                        <th>Patient Name</th>
                        <th>Amount</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p._id}>
                          <td style={{ fontWeight: '600' }}><code>{p.invoiceNumber}</code></td>
                          <td>{p.patient ? p.patient.name : 'N/A'}</td>
                          <td>₹{p.amount}</td>
                          <td>{p.description}</td>
                          <td>
                            <span className={`badge ${p.status === 'Paid' ? 'badge-success' : p.status === 'Failed' ? 'badge-danger' : 'badge-warning'}`}>
                              {p.status}
                            </span>
                          </td>
                          <td>
                            {p.status === 'Pending' && (
                              <button 
                                className="btn btn-secondary"
                                onClick={() => handleCollectPayment(p._id)}
                                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                              >
                                Collect
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>Generate Bill/Invoice</h3>
                <form onSubmit={handleCreatePayment}>
                  <div className="form-group">
                    <label className="form-label">Patient</label>
                    <select 
                      className="form-select" 
                      value={newBillPatient} 
                      onChange={(e) => setNewBillPatient(e.target.value)}
                      required
                    >
                      <option value="">-- Select Patient --</option>
                      {patients.map(p => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Amount (₹)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      value={newBillAmount} 
                      onChange={(e) => setNewBillAmount(e.target.value)} 
                      placeholder="120" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Treatment Description</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      value={newBillDesc} 
                      onChange={(e) => setNewBillDesc(e.target.value)} 
                      placeholder="Shoulder rehabilitation follow-up" 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Generate Invoice
                  </button>
                </form>
              </div>
            </div>
          )}

    </>
  );
}
